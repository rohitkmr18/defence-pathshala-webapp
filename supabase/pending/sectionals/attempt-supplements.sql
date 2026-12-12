-- Staging only: immutable, owner-projected sectional passages and diagram references.
begin;
create table if not exists dp_sectional.set_passage(
  release_id text not null, set_id text not null, starter_ref text not null,
  body text not null check (length(trim(body)) between 1 and 12000),
  content_sha256 text not null check (content_sha256=encode(sha256(convert_to(body,'UTF8')),'hex')),
  primary key(release_id,set_id,starter_ref),
  foreign key(release_id,set_id) references dp_sectional.fixed_set(release_id,set_id)
);
alter table dp_sectional.set_passage enable row level security;
revoke all on dp_sectional.set_passage from public,anon,authenticated;

create or replace function public.dp_sectional_attempt(p_user uuid,p_attempt uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('attemptId',a.id,'exam',a.exam,'subject',a.subject,'topic',a.topic,
    'kind',a.kind,'createdAt',a.created_at,'count',a.question_count,'questions',items.list)
  from dp_sectional.owned_attempt a
  cross join lateral (
    select count(*) n, jsonb_agg(jsonb_build_object(
      'id',q.question_id,'position',seen.display_position,'stem',q.body->>'stem',
      'passage',passage.body,'visualAlt',case when jsonb_typeof(q.body->'visual')='object' then q.body->'visual'->>'alt_text' end,
      'options',jsonb_build_object('A',q.body->'options'->>'A','B',q.body->'options'->>'B',
        'C',q.body->'options'->>'C','D',q.body->'options'->>'D')
    ) order by seen.display_position) list
    from dp_sectional.seen_question seen
    join dp_sectional.set_question q on q.release_id=a.release_id and q.question_id=seen.question_id
    left join dp_sectional.set_passage passage on passage.release_id=q.release_id and passage.set_id=q.set_id
      and passage.starter_ref=q.body->>'shared_starter_ref'
    where seen.attempt_id=a.id and seen.user_id=p_user and seen.display_position is not null
  ) items
  where a.user_id=p_user and a.id=p_attempt and items.n=a.question_count
$$;

create or replace function public.dp_sectional_diagram(p_user uuid,p_attempt uuid,p_position integer)
returns text language sql stable security definer set search_path='' as $$
  select q.body->'visual'->>'svg' from dp_sectional.owned_attempt a
  join dp_sectional.seen_question s on s.attempt_id=a.id and s.user_id=a.user_id
  join dp_sectional.set_question q on q.release_id=a.release_id and q.question_id=s.question_id
  where a.user_id=p_user and a.id=p_attempt and s.display_position=p_position
    and jsonb_typeof(q.body->'visual')='object'
$$;
revoke all on function public.dp_sectional_diagram(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.dp_sectional_diagram(uuid,uuid,integer) to service_role;

create or replace function dp_sectional.check_passages_at_start()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  if exists(select 1 from dp_sectional.set_question q
    where q.release_id=new.release_id and q.set_id=any(new.set_ids)
    and nullif(q.body->>'shared_starter_ref','') is not null
    and not exists(select 1 from dp_sectional.set_passage p where p.release_id=q.release_id
      and p.set_id=q.set_id and p.starter_ref=q.body->>'shared_starter_ref'))
    then raise exception 'Sectional passage missing'; end if;
  return new;
end
$$;
revoke all on function dp_sectional.check_passages_at_start() from public,anon,authenticated;
drop trigger if exists sectional_ensure_passage on dp_sectional.owned_attempt;
create trigger sectional_ensure_passage before insert on dp_sectional.owned_attempt
  for each row execute function dp_sectional.check_passages_at_start();
commit;