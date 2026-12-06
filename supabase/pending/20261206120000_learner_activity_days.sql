-- Visit log for the dashboard streak: one row per learner per IST calendar day they opened the app.
-- Written only by the server (service role) from /api/learner-intelligence; learners can read their own rows.
-- Purely additive: no existing table or row changes. The app works without it (the streak then counts
-- answers, practice sessions and mocks, which already cover every historical day).
create table if not exists public.learner_activity_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.learner_activity_days enable row level security;

drop policy if exists "learner reads own activity days" on public.learner_activity_days;
create policy "learner reads own activity days" on public.learner_activity_days
  for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.learner_activity_days from anon;
grant select on public.learner_activity_days to authenticated;
