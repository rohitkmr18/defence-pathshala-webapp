-- Run on a dedicated migration connection. Supabase CLI batches the statements and ledger entry.
-- Keep the schema changes, validation and notification inside one atomic statement.
set statement_timeout = '30s';
set search_path = pg_catalog;

do $migration$
declare
  profiles_oid oid := 'public.profiles'::regclass;
  view_oid oid := to_regclass('public.profiles_with_exams');
  postgres_oid oid := 'postgres'::regrole;
  authenticated_oid oid := 'authenticated'::regrole;
  guard_oid oid := 'public.prevent_role_change()'::regprocedure;
  signup_oid oid := 'public.handle_new_user()'::regprocedure;
  table_privileges text[] := array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'];
  column_privileges text[] := array['SELECT','INSERT','UPDATE','REFERENCES'];
  role_counts jsonb;
  service_before jsonb;
  service_now jsonb;
  columns_sql text;
  relation_oid oid;
  api_role text;
  privilege_name text;
  phase integer;
  routine record;
  guard_body text;
  relation_name text;
begin
  perform set_config('lock_timeout', '3s', true);
  lock table public.profiles in access exclusive mode;

  if current_user <> 'postgres' then
    raise exception 'R1A.1 requires the reviewed postgres migration owner';
  end if;
  if exists (
    select from pg_roles
    where rolname in ('anon', 'authenticated')
      and (rolsuper or rolbypassrls or rolcreaterole or rolcreatedb or rolreplication or rolcanlogin)
  ) or exists (
    select from pg_auth_members
    where member in ('anon'::regrole, authenticated_oid)
  ) then
    raise exception 'Unexpected API role attributes or outbound membership';
  end if;
  if not exists (
    select from pg_class where oid = profiles_oid and relkind = 'r' and relowner = postgres_oid
      and relrowsecurity and not relforcerowsecurity and not relispartition
  ) or (select array_agg(attname::text order by attname) from pg_attribute
        where attrelid = profiles_oid and attnum > 0 and not attisdropped) is distinct from
       array['created_at','full_name','id','onboarding_completed','role','target_year','updated_at'] then
    raise exception 'Unexpected profiles owner, shape or RLS mode';
  end if;
  if not exists (
    select from pg_attribute a join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
    where a.attrelid = profiles_oid and a.attname = 'role' and a.atttypid = 'text'::regtype
      and a.attnotnull and pg_get_expr(d.adbin, d.adrelid) = '''student''::text'
  ) or not exists (
    select from pg_constraint c where c.conrelid = profiles_oid and c.contype = 'c' and c.convalidated
      and regexp_replace(lower(pg_get_constraintdef(c.oid)), '[[:space:]()]', '', 'g') =
        'checkrole=anyarray[''student''::text,''admin''::text]'
  ) then
    raise exception 'Unexpected profiles.role type, default or constraint';
  end if;
  if (select count(*) from pg_policy where polrelid = profiles_oid) <> 2 or (
    select count(*) from pg_policy
    where polrelid = profiles_oid and polpermissive and polroles = array[authenticated_oid]
      and regexp_replace(pg_get_expr(polqual, polrelid), '[[:space:]()]', '', 'g') = 'SELECTauth.uidASuid=id'
      and ((polcmd = 'r' and polname = 'Users can view own profile' and polwithcheck is null)
        or (polcmd = 'w' and polname = 'Users can update own profile'
          and regexp_replace(pg_get_expr(polwithcheck, polrelid), '[[:space:]()]', '', 'g') = 'SELECTauth.uidASuid=id'))
  ) <> 2 then
    raise exception 'Unexpected profiles own-row policies';
  end if;
  if not exists (
    select from pg_trigger where tgrelid = profiles_oid and tgname = 'prevent_role_change_trigger'
      and tgfoid = guard_oid and tgtype = 19 and tgenabled = 'O' and not tgisinternal
      and tgqual is null and tgnargs = 0 and tgattr::text = ''
  ) or not exists (
    select from pg_trigger where tgrelid = 'auth.users'::regclass and tgname = 'on_auth_user_created'
      and tgfoid = signup_oid and tgtype = 5 and tgenabled = 'O' and not tgisinternal
      and tgqual is null and tgnargs = 0
  ) then
    raise exception 'Unexpected profile role or signup trigger';
  end if;

  if view_oid is not null then
    lock table public.profiles_with_exams in access exclusive mode;
    if not exists (
      select from pg_class where oid = view_oid and relkind = 'v' and relowner = postgres_oid
        and reloptions @> array['security_invoker=true']
    ) then
      raise exception 'Unexpected profiles_with_exams owner or security mode';
    end if;
  end if;
  if not exists (
    select from pg_namespace where nspname = 'dp_onboarding_private' and nspowner = postgres_oid
      and has_schema_privilege('authenticated', oid, 'USAGE')
      and not has_schema_privilege('anon', oid, 'USAGE')
      and not has_schema_privilege('authenticated', oid, 'CREATE')
  ) then
    raise exception 'Unexpected private onboarding schema permissions';
  end if;
  if exists (
    with recursive dependents(oid) as (
      select profiles_oid
      union
      select r.ev_class from dependents tree
      join pg_depend d on d.refclassid = 'pg_class'::regclass and d.refobjid = tree.oid
      join pg_rewrite r on d.classid = 'pg_rewrite'::regclass and r.oid = d.objid
      join pg_class c on c.oid = r.ev_class and c.relkind in ('v','m')
    )
    select from dependents where oid <> profiles_oid and oid is distinct from view_oid
  ) then
    raise exception 'Unexpected view dependency on profiles';
  end if;

  select jsonb_object_agg(role, n) into role_counts
  from (select role, count(*) n from public.profiles group by role) counts;

  for phase in 0..1 loop
    for routine in
      select spec.signature, spec.definer, spec.learner, p.*
      from (values
        (guard_oid, true, false),
        (signup_oid, true, false),
        ('dp_onboarding_private.save_preparation_profile(text,integer,text[],boolean)'::regprocedure::oid, true, true),
        ('public.complete_onboarding(text,integer,text[])'::regprocedure::oid, false, true),
        ('public.update_preparation_profile(text,integer,text[])'::regprocedure::oid, false, true)
      ) spec(signature, definer, learner) join pg_proc p on p.oid = spec.signature
    loop
      if routine.proowner <> postgres_oid or routine.prosecdef <> routine.definer
        or routine.proconfig is distinct from array['search_path=""']
        or has_function_privilege('anon', routine.signature, 'EXECUTE')
        or has_function_privilege('authenticated', routine.signature, 'EXECUTE') <> routine.learner
        or has_function_privilege('authenticated', routine.signature, 'EXECUTE WITH GRANT OPTION')
        or (routine.learner and has_function_privilege('service_role', routine.signature, 'EXECUTE'))
        or exists (
          select from aclexplode(coalesce(routine.proacl, acldefault('f', routine.proowner)))
          where grantee = 0 and privilege_type = 'EXECUTE'
        ) then
        raise exception 'Unexpected ownership, security mode, search path or execute grants for %',
          routine.signature::regprocedure;
      end if;
    end loop;

    select regexp_replace(regexp_replace(lower(prosrc), '--[^\n]*', '', 'g'), '[[:space:]]', '', 'g')
      into guard_body from pg_proc where oid = guard_oid;
    if guard_body !~ $pattern$^beginifauth[.]role\(\)='service_role'thenreturnnew;endif;ifnew[.]role(isdistinctfrom|<>)old[.]rolethenraiseexception'rolechangesarenotallowed[.]'(usingerrcode='42501')?;endif;returnnew;end;$pattern$
      or (phase = 1 and position('new.roleisdistinctfromold.role' in guard_body) = 0) then
      raise exception 'Unexpected role-guard implementation';
    end if;

    select jsonb_agg(jsonb_build_array(r, col, priv, allowed, grantable) order by r, col, priv)
      into service_now from (
        select r, '' col, priv, has_table_privilege('service_role', r, priv) allowed,
          has_table_privilege('service_role', r, priv || ' WITH GRANT OPTION') grantable
        from unnest(array[profiles_oid, view_oid]) r cross join unnest(table_privileges) priv where r is not null
        union all
        select a.attrelid, a.attname::text, priv, has_column_privilege('service_role', a.attrelid, a.attnum, priv),
          has_column_privilege('service_role', a.attrelid, a.attnum, priv || ' WITH GRANT OPTION')
        from pg_attribute a cross join unnest(column_privileges) priv
        where a.attrelid in (profiles_oid, view_oid) and a.attnum > 0 and not a.attisdropped
      ) rights;

    if phase = 0 then
      service_before := service_now;
      if not has_table_privilege('service_role', profiles_oid, 'SELECT')
        or not has_table_privilege('service_role', profiles_oid, 'UPDATE') then
        raise exception 'Missing reviewed service profile access';
      end if;
      foreach relation_oid in array array[profiles_oid, view_oid] loop
        if relation_oid is null then continue; end if;
        relation_name := case when relation_oid = profiles_oid then 'public.profiles' else 'public.profiles_with_exams' end;
        select string_agg(quote_ident(attname), ', ' order by attnum) into columns_sql
        from pg_attribute where attrelid = relation_oid and attnum > 0 and not attisdropped;
        execute format('revoke all privileges on table %s from public, anon, authenticated', relation_name);
        execute format('revoke all privileges (%s) on table %s from public, anon, authenticated', columns_sql, relation_name);
        execute format('grant select on table %s to authenticated', relation_name);
      end loop;

      create or replace function public.prevent_role_change() returns trigger
        language plpgsql security definer set search_path = '' as $guard$
      begin
        if auth.role() = 'service_role' then return new; end if;
        if new.role is distinct from old.role then
          raise exception 'Role changes are not allowed.' using errcode = '42501';
        end if;
        return new;
      end;
      $guard$;
    elsif service_now is distinct from service_before then
      raise exception 'Effective trusted service grants changed';
    end if;
  end loop;

  foreach relation_oid in array array[profiles_oid, view_oid] loop
    if relation_oid is null then continue; end if;
    foreach api_role in array array['anon', 'authenticated'] loop
      foreach privilege_name in array table_privileges loop
        if has_table_privilege(api_role, relation_oid, privilege_name) <>
          (api_role = 'authenticated' and privilege_name = 'SELECT')
          or has_table_privilege(api_role, relation_oid, privilege_name || ' WITH GRANT OPTION') then
          raise exception 'Unexpected effective relation privilege: % % %', api_role, relation_oid::regclass, privilege_name;
        end if;
      end loop;
      foreach privilege_name in array column_privileges loop
        if exists (
          select from pg_attribute a where a.attrelid = relation_oid and a.attnum > 0 and not a.attisdropped
            and (has_column_privilege(api_role, relation_oid, a.attnum, privilege_name) <>
              (api_role = 'authenticated' and privilege_name = 'SELECT')
              or has_column_privilege(api_role, relation_oid, a.attnum, privilege_name || ' WITH GRANT OPTION'))
        ) then
          raise exception 'Unexpected effective column privilege: % % %', api_role, relation_oid::regclass, privilege_name;
        end if;
      end loop;
    end loop;
  end loop;
  if (select jsonb_object_agg(role, n) from
      (select role, count(*) n from public.profiles group by role) counts) is distinct from role_counts then
    raise exception 'Profile role counts changed';
  end if;
  perform pg_notify('pgrst', 'reload schema');
end;
$migration$;

reset search_path;
reset statement_timeout;
