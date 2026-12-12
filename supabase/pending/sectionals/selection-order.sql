-- Preview selection order. Return only ranked labels, not inventory counts or question IDs.
begin;
create or replace function public.dp_sectional_selection_order(p_release text,p_user uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  with available_sets as (
    select e.exam,s.set_id,s.subject,s.topic,s.kind
    from dp_sectional.fixed_set s
    join dp_sectional.release r on r.release_id=s.release_id
    cross join lateral unnest(s.eligible_exams) e(exam)
    where s.release_id=p_release and r.state in ('held','active')
      and (p_user is null or not exists (
        select 1 from dp_sectional.set_question q join dp_sectional.seen_question seen
          on seen.user_id=p_user and seen.question_id=q.question_id
        where q.release_id=s.release_id and q.set_id=s.set_id
      ))
  ), available_questions as (
    select a.exam,a.subject,a.topic,a.kind,q.question_id
    from available_sets a join dp_sectional.set_question q on q.release_id=p_release and q.set_id=a.set_id
  ), by_scope as (
    select exam,subject,topic,kind,count(distinct question_id) n
    from available_questions group by exam,subject,topic,kind
    union all
    select exam,subject,''::text,'subject'::text,count(distinct question_id) n
    from available_questions group by exam,subject
  )
  select coalesce(jsonb_agg(jsonb_build_object('exam',exam,'subject',subject,'topic',topic,'kind',kind)
    order by exam,n desc,subject,topic,kind),'[]'::jsonb)
  from by_scope
$$;
revoke all on function public.dp_sectional_selection_order(text,uuid) from public,anon,authenticated;
grant execute on function public.dp_sectional_selection_order(text,uuid) to service_role;
commit;
