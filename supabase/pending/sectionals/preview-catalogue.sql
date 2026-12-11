-- Aggregate-only catalogue for the isolated, read-only staging preview.
begin;
create or replace function public.dp_sectional_preview_catalogue(p_release text)
returns jsonb language sql stable security definer set search_path='' as $$
  with pools as (
    select e.exam,s.subject,s.topic,s.kind,count(*) total,count(*) available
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
commit;