-- Rank visible practice areas for protected-preview guests without returning counts, set IDs or questions.
begin;
create or replace function public.dp_sectional_catalogue_order(p_release text)
returns jsonb language sql stable security definer set search_path='' as $$
  with choices as (
    select e.exam,s.subject,s.topic,s.kind,count(*) as n
    from dp_sectional.fixed_set s
    join dp_sectional.release r on r.release_id=s.release_id
    cross join lateral unnest(s.eligible_exams) e(exam)
    where s.release_id=p_release and r.state in ('held','active')
    group by e.exam,s.subject,s.topic,s.kind
  )
  select coalesce(jsonb_agg(jsonb_build_object('exam',exam,'subject',subject,'topic',topic,'kind',kind)
    order by exam,n desc,subject,topic,kind),'[]'::jsonb)
  from choices
$$;
revoke all on function public.dp_sectional_catalogue_order(text) from public,anon,authenticated;
grant execute on function public.dp_sectional_catalogue_order(text) to service_role;
commit;
