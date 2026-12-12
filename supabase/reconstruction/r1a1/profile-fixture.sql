-- Run only in a new disposable database with psql -v production=true or false.
create schema auth;
create table auth.users (
  id uuid primary key,
  raw_user_meta_data jsonb not null default '{}',
  raw_app_meta_data jsonb not null default '{}'
);
create function auth.uid() returns uuid language sql stable set search_path = '' as $$
  select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid;
$$;
create function auth.role() returns text language sql stable set search_path = '' as $$
  select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role');
$$;
grant usage on schema public, auth to anon, authenticated, service_role;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  target_year integer,
  onboarding_completed boolean not null default false
);
alter table public.profiles enable row level security;
create policy "Users can view own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Users can update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create table public.user_exam_preferences (
  user_id uuid not null references public.profiles(id) on delete cascade,
  exam text not null check (exam in ('CDS','CAPF-AC','NDA','AFCAT','UPSC-CSE')),
  created_at timestamptz not null default now(),
  primary key (user_id, exam)
);
alter table public.user_exam_preferences enable row level security;
create policy "Users can read own exam preferences" on public.user_exam_preferences
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can insert own exam preferences" on public.user_exam_preferences
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can delete own exam preferences" on public.user_exam_preferences
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete, truncate, references, trigger
  on public.profiles to anon, authenticated, service_role;
grant select, insert, update, delete, truncate, references, trigger
  on public.user_exam_preferences to service_role;
create function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

\if :production
  grant select, insert, update, delete, truncate, references, trigger on public.user_exam_preferences to anon, authenticated;
  create function public.prevent_role_change() returns trigger
    language plpgsql security definer set search_path = '' as $$
  begin
    if auth.role() = 'service_role' then return new; end if;
    if new.role <> old.role then raise exception 'Role changes are not allowed.'; end if;
    return new;
  end;
  $$;
  revoke all on function public.prevent_role_change() from public, anon, authenticated;
  create trigger prevent_role_change_trigger before update on public.profiles
    for each row execute function public.prevent_role_change();
  -- Representative aggregate view based on reported dependencies and invoker mode.
  create view public.profiles_with_exams with (security_invoker = true) as
    select p.*, coalesce(array_agg(e.exam order by e.exam) filter (where e.exam is not null), '{}'::text[]) as target_exams
    from public.profiles p left join public.user_exam_preferences e on e.user_id = p.id group by p.id;
  grant select on public.profiles_with_exams to anon, authenticated, service_role;
  grant update on public.profiles_with_exams to authenticated;
\else
  grant select, insert, delete on public.user_exam_preferences to authenticated;
  \ir ../../prelaunch/afcat/20261025233000_afcat_staging_role_guard.sql
\endif
\ir ../../migrations/20261003184207_atomic_onboarding.sql
\ir ../../prelaunch/nda/20261127130000_nda_onboarding.sql

insert into auth.users (id, raw_user_meta_data, raw_app_meta_data) values
  ('11111111-1111-4111-8111-111111111111', '{"full_name":"Synthetic Learner"}', '{}'),
  ('22222222-2222-4222-8222-222222222222', '{"full_name":"Second Learner"}', '{}'),
  ('33333333-3333-4333-8333-333333333333', '{"full_name":"Admin Fixture"}', '{}'),
  ('44444444-4444-4444-8444-444444444444', '{"role":"admin"}', '{}'),
  ('55555555-5555-4555-8555-555555555555', '{}', '{"role":"admin"}'),
  ('66666666-6666-4666-8666-666666666666', '{}', '{}');
update public.profiles set full_name = 'Existing learner', target_year = 2028, onboarding_completed = true
  where id = '22222222-2222-4222-8222-222222222222';
insert into public.user_exam_preferences (user_id, exam)
  values ('22222222-2222-4222-8222-222222222222','NDA');

begin;
set local role service_role;
select set_config('request.jwt.claim.role', 'service_role', true);
update public.profiles set role = 'admin' where id = '66666666-6666-4666-8666-666666666666';
update public.profiles set role = 'student' where id = '66666666-6666-4666-8666-666666666666';
\if :production
  update public.profiles set role = 'admin' where id = '33333333-3333-4333-8333-333333333333';
\endif
commit;
