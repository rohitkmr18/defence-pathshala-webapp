-- Sectional player runs and results. Keep real inventory held until end-to-end staging passes.
begin;

create table if not exists dp_sectional.attempt_run (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null,
  user_id uuid not null,
  run_no integer not null check(run_no > 0),
  started_at timestamptz not null default now(),
  deadline_at timestamptz not null,
  submitted_at timestamptz,
  correct_points integer not null check(correct_points > 0),
  wrong_points integer not null check(wrong_points >= 0),
  points_divisor integer not null check(points_divisor > 0),
  unique(attempt_id,run_no),
  foreign key(attempt_id,user_id) references dp_sectional.owned_attempt(id,user_id),
  check(deadline_at > started_at)
);
create unique index if not exists sectional_one_open_run on dp_sectional.attempt_run(attempt_id) where submitted_at is null;

create table if not exists dp_sectional.run_answer (
  run_id uuid not null references dp_sectional.attempt_run(id),
  position integer not null check(position between 1 and 50),
  choice text not null check(choice in ('A','B','C','D')),
  updated_at timestamptz not null default now(),
  primary key(run_id,position)
);
alter table dp_sectional.attempt_run enable row level security;
alter table dp_sectional.run_answer enable row level security;
revoke all on dp_sectional.attempt_run,dp_sectional.run_answer from public,anon,authenticated;

-- Sectional practice timings scale the existing full-paper pace. Exact marking is stored as integers.
create or replace function dp_sectional.run_policy(p_exam text,p_subject text,p_count integer)
returns table(seconds integer,correct_points integer,wrong_points integer,points_divisor integer)
language sql immutable security invoker set search_path='' as $$
  select case
    when p_exam='NDA' and p_subject='Mathematics' then p_count*75
    when p_exam='NDA' then p_count*60
    when p_exam='CDS' then p_count*60
    when p_exam='CAPF' then p_count*288/5
    when p_exam='AFCAT' then p_count*72 end,
  case when p_exam='NDA' and p_subject='Mathematics' then 15 when p_exam='NDA' then 12 when p_exam='CDS' then 15 when p_exam='CAPF' then 6 when p_exam='AFCAT' then 3 end,
  case when p_exam='NDA' and p_subject='Mathematics' then 5 when p_exam='NDA' then 4 when p_exam='CDS' then 5 when p_exam='CAPF' then 2 when p_exam='AFCAT' then 1 end,
  case when p_exam='NDA' and p_subject='Mathematics' then 6 when p_exam='NDA' then 3 when p_exam='CDS' then 18 when p_exam='CAPF' then 3 when p_exam='AFCAT' then 1 end
$$;

create or replace function dp_sectional.open_first_run()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  insert into dp_sectional.attempt_run(attempt_id,user_id,run_no,started_at,deadline_at,correct_points,wrong_points,points_divisor)
  select new.id,new.user_id,1,new.created_at,new.created_at+make_interval(secs=>p.seconds),p.correct_points,p.wrong_points,p.points_divisor
  from dp_sectional.run_policy(new.exam,new.subject,new.question_count) p;
  return new;
end
$$;
drop trigger if exists sectional_first_run on dp_sectional.owned_attempt;
create trigger sectional_first_run after insert on dp_sectional.owned_attempt for each row execute function dp_sectional.open_first_run();
revoke all on function dp_sectional.run_policy(text,text,integer),dp_sectional.open_first_run() from public,anon,authenticated;

create or replace function public.dp_sectional_player(p_user uuid,p_attempt uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select base.body || jsonb_build_object('runId',r.id,'runNumber',r.run_no,'expiresAt',r.deadline_at,
    'serverTime',statement_timestamp(),'submittedAt',r.submitted_at,
    'correctPoints',r.correct_points,'wrongPoints',r.wrong_points,'pointsDivisor',r.points_divisor,
    'selected',coalesce((select jsonb_object_agg(a.position::text,a.choice) from dp_sectional.run_answer a where a.run_id=r.id),'{}'::jsonb))
  from lateral (select public.dp_sectional_attempt(p_user,p_attempt) body) base
  cross join lateral (select * from dp_sectional.attempt_run x where x.attempt_id=p_attempt and x.user_id=p_user order by x.run_no desc limit 1) r
  where base.body is not null
$$;

create or replace function public.dp_sectional_answer(p_user uuid,p_run uuid,p_position integer,p_choice text)
returns text language plpgsql security definer set search_path='' as $$
declare v dp_sectional.attempt_run%rowtype;
begin
  select * into v from dp_sectional.attempt_run where id=p_run and user_id=p_user for update;
  if not found then return 'not_found'; end if;
  if v.submitted_at is not null then return 'submitted'; end if;
  if clock_timestamp()>=v.deadline_at then return 'expired'; end if;
  if p_choice is not null and p_choice not in ('A','B','C','D') then return 'invalid'; end if;
  if not exists(select 1 from dp_sectional.seen_question where attempt_id=v.attempt_id and user_id=p_user and display_position=p_position)
  then return 'invalid'; end if;
  if p_choice is null then delete from dp_sectional.run_answer where run_id=p_run and position=p_position;
  else insert into dp_sectional.run_answer(run_id,position,choice) values(p_run,p_position,p_choice)
       on conflict(run_id,position) do update set choice=excluded.choice,updated_at=clock_timestamp();
  end if;
  return 'saved';
end
$$;

create or replace function public.dp_sectional_submit(p_user uuid,p_run uuid)
returns text language plpgsql security definer set search_path='' as $$
declare v dp_sectional.attempt_run%rowtype;
begin
  select * into v from dp_sectional.attempt_run where id=p_run and user_id=p_user for update;
  if not found then return 'not_found'; end if;
  if v.submitted_at is not null then return 'submitted'; end if;
  update dp_sectional.attempt_run set submitted_at=clock_timestamp() where id=p_run;
  return 'submitted';
end
$$;

-- Correct answers and explanations are projected only for an owned, submitted run.
create or replace function public.dp_sectional_result(p_user uuid,p_run uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  with marked as (
    select seen.display_position position,q.body->>'stem' stem,q.body->>'subtopic' subtopic,
      q.body->>'answer' correct,(q.body->'options')->>(q.body->>'answer') correct_text,
      q.body->>'explanation' explanation,x.choice,
      case when x.choice is null then 0 when x.choice=q.body->>'answer' then r.correct_points else -r.wrong_points end points,
      r.points_divisor divisor
    from dp_sectional.attempt_run r
    join dp_sectional.owned_attempt a on a.id=r.attempt_id and a.user_id=r.user_id
    join dp_sectional.seen_question seen on seen.attempt_id=a.id and seen.user_id=r.user_id
    join dp_sectional.set_question q on q.release_id=a.release_id and q.question_id=seen.question_id
    left join dp_sectional.run_answer x on x.run_id=r.id and x.position=seen.display_position
    where r.id=p_run and r.user_id=p_user and r.submitted_at is not null
  )
  select case when count(*)=0 then null else jsonb_build_object(
    'runId',p_run,'score',sum(points)::numeric/max(divisor),'correct',count(*) filter(where choice=correct),
    'incorrect',count(*) filter(where choice is not null and choice<>correct),
    'unanswered',count(*) filter(where choice is null),'total',count(*),
    'review',jsonb_agg(jsonb_build_object('position',position,'stem',stem,'subtopic',subtopic,'selected',choice,
      'correct',correct,'correctText',correct_text,'explanation',explanation) order by position))
  end from marked
$$;

create or replace function public.dp_sectional_retake(p_user uuid,p_attempt uuid,p_prior_run uuid)
returns text language plpgsql security definer set search_path='' as $$
declare a dp_sectional.owned_attempt%rowtype; v dp_sectional.attempt_run%rowtype;
begin
  select * into a from dp_sectional.owned_attempt where id=p_attempt and user_id=p_user for update;
  if not found then return 'not_found'; end if;
  select * into v from dp_sectional.attempt_run where attempt_id=p_attempt and user_id=p_user order by run_no desc limit 1;
  if not found then return 'not_found'; end if;
  if v.submitted_at is null then return 'resumed'; end if;
  if v.id<>p_prior_run then return 'request_mismatch'; end if;
  insert into dp_sectional.attempt_run(attempt_id,user_id,run_no,deadline_at,correct_points,wrong_points,points_divisor)
  select a.id,a.user_id,v.run_no+1,now()+make_interval(secs=>p.seconds),p.correct_points,p.wrong_points,p.points_divisor
  from dp_sectional.run_policy(a.exam,a.subject,a.question_count) p;
  return 'restarted';
end
$$;
revoke all on function public.dp_sectional_player(uuid,uuid),public.dp_sectional_answer(uuid,uuid,integer,text),public.dp_sectional_submit(uuid,uuid),public.dp_sectional_result(uuid,uuid),public.dp_sectional_retake(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.dp_sectional_player(uuid,uuid),public.dp_sectional_answer(uuid,uuid,integer,text),public.dp_sectional_submit(uuid,uuid),public.dp_sectional_result(uuid,uuid),public.dp_sectional_retake(uuid,uuid,uuid) to service_role;
commit;
