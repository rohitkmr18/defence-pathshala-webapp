-- Aggregate-only catalogue for the isolated, read-only staging preview.
begin;
create or replace function public.dp_sectional_preview_catalogue(p_release text)
returns jsonb language sql stable security definer set search_path='' as $$
  with pools as (
    select e.exam,s.subject,s.topic,s.kind,count(*) total,count(*) available, jsonb_agg(s.set_id order by s.slot,s.set_id) sets
    from dp_sectional.fixed_set s
    join dp_sectional.release r on r.release_id=s.release_id
    cross join lateral unnest(s.eligible_exams) e(exam)
    where r.release_id=p_release and r.state='held'
    group by e.exam,s.subject,s.topic,s.kind
  )
  select jsonb_build_object('balance',0,'pools',
    coalesce(jsonb_agg(to_jsonb(p) order by p.exam,p.subject,p.topic,p.kind),'[]'::jsonb))
  from pools p
$$;
revoke all on function public.dp_sectional_preview_catalogue(text) from public,anon,authenticated;
grant execute on function public.dp_sectional_preview_catalogue(text) to service_role;

-- Authorised founder review can inspect actual held prompts, never answer keys or student state.
create or replace function public.dp_sectional_preview_set(p_release text,p_set text)
returns jsonb language sql stable security definer set search_path='' as $$
  select case when count(*)=25 then jsonb_build_object('setId',p_set,'questions',jsonb_agg(jsonb_build_object(
    'id',q.question_id,'position',q.position,'stem',q.body->>'stem',
    'options',jsonb_build_object('A',q.body->'options'->>'A','B',q.body->'options'->>'B','C',q.body->'options'->>'C','D',q.body->'options'->>'D'),
    'passage',p.body,'visualAlt',case when jsonb_typeof(q.body->'visual')='object' then q.body->'visual'->>'alt_text' end
  ) order by q.position)) else null end
  from dp_sectional.set_question q
  join dp_sectional.release r on r.release_id=q.release_id and r.state='held'
  left join dp_sectional.set_passage p on p.release_id=q.release_id and p.set_id=q.set_id and p.starter_ref=q.body->>'shared_starter_ref'
  where q.release_id=p_release and q.set_id=p_set
$$;
create or replace function public.dp_sectional_preview_diagram(p_release text,p_set text,p_position integer)
returns text language sql stable security definer set search_path='' as $$
  select q.body->'visual'->>'svg' from dp_sectional.set_question q
  join dp_sectional.release r on r.release_id=q.release_id and r.state='held'
  where q.release_id=p_release and q.set_id=p_set and q.position=p_position and jsonb_typeof(q.body->'visual')='object'
$$;
revoke all on function public.dp_sectional_preview_set(text,text),public.dp_sectional_preview_diagram(text,text,integer) from public,anon,authenticated;
grant execute on function public.dp_sectional_preview_set(text,text),public.dp_sectional_preview_diagram(text,text,integer) to service_role;
commit;