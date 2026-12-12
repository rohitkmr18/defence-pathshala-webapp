-- Proposed read-only operator inspection. This file was not executed against a hosted database.
-- Verify the intended target independently before opening a connection.
begin read only;
set local statement_timeout = '15s';
set local lock_timeout = '2s';

select current_database(), current_user, current_setting('server_version');

select c.oid::regclass as relation, c.relkind, c.relowner::regrole as owner, c.relrowsecurity,
  c.relforcerowsecurity, c.reloptions, c.relacl
from pg_class c
where c.oid in ('public.profiles'::regclass, to_regclass('public.profiles_with_exams'),
  'public.user_exam_preferences'::regclass);

select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies where schemaname = 'public' and tablename in ('profiles', 'user_exam_preferences')
order by tablename, policyname;

select a.attname, a.atttypid::regtype, a.attnotnull, pg_get_expr(d.adbin, d.adrelid) as default_value
from pg_attribute a left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
where a.attrelid = 'public.profiles'::regclass and a.attnum > 0 and not a.attisdropped;
select conname, convalidated, pg_get_constraintdef(oid) from pg_constraint
where conrelid = 'public.profiles'::regclass;

select t.tgrelid::regclass as relation, t.tgname, t.tgenabled, pg_get_triggerdef(t.oid)
from pg_trigger t where not t.tgisinternal
  and t.tgrelid in ('public.profiles'::regclass, 'auth.users'::regclass);

select p.oid::regprocedure as routine, p.proowner::regrole as owner, p.prosecdef,
  p.proconfig, p.proacl, md5(pg_get_functiondef(p.oid)) as definition_md5
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname in ('public', 'dp_onboarding_private')
  and p.proname in ('handle_new_user', 'prevent_role_change', 'complete_onboarding',
    'update_preparation_profile', 'save_preparation_profile');

with recursive memberships(root, member, target, inheritable, settable, path) as (
  select m.member, m.member, m.roleid, m.inherit_option, m.set_option, array[m.member,m.roleid]
  from pg_auth_members m where m.member in ('anon'::regrole, 'authenticated'::regrole, 'service_role'::regrole)
  union all
  select p.root, m.member, m.roleid, p.inheritable and m.inherit_option, p.settable and m.set_option,
    p.path || m.roleid
  from memberships p join pg_auth_members m on m.member = p.target where not m.roleid = any(p.path)
)
select root::regrole, member::regrole, target::regrole, inheritable, settable from memberships;

with recursive dependents(oid) as (
  select 'public.profiles'::regclass::oid
  union
  select r.ev_class from dependents tree
  join pg_depend d on d.refclassid = 'pg_class'::regclass and d.refobjid = tree.oid
  join pg_rewrite r on d.classid = 'pg_rewrite'::regclass and r.oid = d.objid
  join pg_class c on c.oid = r.ev_class and c.relkind in ('v', 'm')
)
select c.oid::regclass, c.relowner::regrole, c.reloptions
from dependents join pg_class c using (oid);

with relation as (
  select unnest(array['public.profiles'::regclass, to_regclass('public.profiles_with_exams')]) as oid
)
select oid::regclass as relation, api_role, privilege,
  has_table_privilege(api_role, oid, privilege) as effective,
  has_table_privilege(api_role, oid, privilege || ' WITH GRANT OPTION') as grantable
from relation
cross join unnest(array['anon','authenticated','service_role','postgres']) api_role
cross join unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) privilege
where oid is not null
order by relation, api_role, privilege;

select a.attrelid::regclass as relation, a.attname, a.attacl, api_role, privilege,
  has_column_privilege(api_role, a.attrelid, a.attnum, privilege) as effective
from pg_attribute a
cross join unnest(array['anon','authenticated','service_role','postgres']) api_role
cross join unnest(array['SELECT','INSERT','UPDATE','REFERENCES']) privilege
where a.attrelid in ('public.profiles'::regclass, to_regclass('public.profiles_with_exams'))
  and a.attnum > 0 and not a.attisdropped
order by relation, a.attname, api_role, privilege;

select role, count(*) from public.profiles group by role order by role;
select version, name from supabase_migrations.schema_migrations where version = '20261207171109';

rollback;
