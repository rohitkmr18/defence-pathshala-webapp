-- Account-owned entry points to resume a run or open its current analysis.
begin;
create or replace function public.dp_sectional_history(p_user uuid,p_release text)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(v) order by v."createdAt" desc),'[]'::jsonb)
 from (
   select a.id "attemptId", a.exam, a.subject, a.topic, a.question_count count,
     a.created_at "createdAt", latest.submitted_at is not null completed
   from dp_sectional.owned_attempt a
   cross join lateral (select x.submitted_at from dp_sectional.attempt_run x
     where x.attempt_id=a.id and x.user_id=p_user order by x.run_no desc limit 1) latest
   where a.user_id=p_user and a.release_id=p_release
   order by a.created_at desc limit 30
 ) v
$$;
revoke all on function public.dp_sectional_history(uuid,text) from public,anon,authenticated;
grant execute on function public.dp_sectional_history(uuid,text) to service_role;
commit;