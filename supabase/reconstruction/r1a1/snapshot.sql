with relations as (
  select c.oid, c.relname, c.relacl, c.reloptions
  from pg_class c where c.oid in ('public.profiles'::regclass, to_regclass('public.profiles_with_exams'))
), privileges as (
  select r.relname, caller, p,
    has_table_privilege(caller, r.oid, p) as granted,
    has_table_privilege(caller, r.oid, p || ' WITH GRANT OPTION') as grantable
  from relations r
  cross join unnest(array['anon','authenticated','service_role','postgres']) caller
  cross join unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) p
), columns as (
  select r.relname, a.attname, caller, p,
    has_column_privilege(caller, r.oid, a.attnum, p) as granted,
    has_column_privilege(caller, r.oid, a.attnum, p || ' WITH GRANT OPTION') as grantable,
    a.attacl::text as explicit_acl
  from relations r join pg_attribute a on a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped
  cross join unnest(array['anon','authenticated','service_role','postgres']) caller
  cross join unnest(array['SELECT','INSERT','UPDATE','REFERENCES']) p
)
select jsonb_build_object(
  'roles', (select jsonb_object_agg(role, n) from (select role, count(*) n from public.profiles group by role) counts),
  'profile_fingerprint', (select md5(jsonb_agg(to_jsonb(p) order by id)::text) from public.profiles p),
  'preferences_fingerprint', (select md5(jsonb_agg(to_jsonb(e) order by user_id, exam)::text) from public.user_exam_preferences e),
  'relations', (select jsonb_agg(to_jsonb(r) order by relname) from relations r),
  'table', (select jsonb_agg(to_jsonb(t) order by relname, caller, p) from privileges t),
  'columns', (select jsonb_agg(to_jsonb(c) order by relname, attname, caller, p) from columns c),
  'guard_fingerprint', (select md5(pg_get_functiondef('public.prevent_role_change()'::regprocedure)))
);
