-- Apply after the sectional run schema. Read-only: no triggers, grants to students, or backfill.
begin;

create or replace function public.dp_learner_mock_insights(p_user uuid, p_preview_release text default null, p_include_mistakes boolean default true)
returns jsonb language sql stable security definer set search_path='' as $$
with full_runs as materialized (
  select 'full'::text source,'generic'::text engine,s.id run_id,null::uuid attempt_id,t.id test_id,
    t.paper_id,case split_part(t.paper_id,'-',1) when 'capf' then 'CAPF-AC' when 'cds' then 'CDS' when 'nda' then 'NDA' end exam,
    t.title,r.completed_at,r.correct_count correct,r.incorrect_count incorrect,r.score::numeric score,r.max_marks::numeric max_marks
  from public.mock_sessions s
  join public.mock_session_results r on r.session_id=s.id and r.user_id=s.user_id
  join public.mock_tests t on t.id=s.test_id
  where s.user_id=p_user and s.status in ('SUBMITTED','EXPIRED')
    and t.paper_id in ('cds-gk','cds-english','cds-maths','capf-p1','nda-maths','nda-gat')
  union all
  select 'full','afcat',s.id,null::uuid,t.id,'afcat-written','AFCAT',t.title,
    r.completed_at,r.correct_count,r.incorrect_count,r.score::numeric,r.max_marks::numeric
  from public.afcat_sessions s
  join public.afcat_session_results r on r.session_id=s.id and r.user_id=s.user_id
  join public.afcat_tests t on t.id=s.test_id
  where s.user_id=p_user and s.status in ('SUBMITTED','EXPIRED') and t.kind='FULL_MOCK'
), sectional_marks as materialized (
  select r.id run_id,a.id attempt_id,r.submitted_at completed_at,r.correct_points,r.wrong_points,r.points_divisor,
    a.question_count,a.exam,a.subject,a.topic,q.question_id,q.body,x.choice,
    q.body->>'answer' as answer
  from dp_sectional.attempt_run r
  join dp_sectional.owned_attempt a on a.id=r.attempt_id and a.user_id=r.user_id
  join dp_sectional.seen_question seen on seen.attempt_id=a.id and seen.user_id=a.user_id
  join dp_sectional.set_question q on q.release_id=a.release_id and q.question_id=seen.question_id
  left join dp_sectional.run_answer x on x.run_id=r.id and x.position=seen.display_position
  where r.user_id=p_user and r.submitted_at is not null
    and (a.release_id like 'dp-sec-prod-%' or a.release_id=p_preview_release)
), sectional_runs as (
  select 'sectional' source,'sectional' engine,run_id,attempt_id,null::uuid test_id,null::text paper_id,
    case exam when 'CAPF' then 'CAPF-AC' else exam end exam,
    case when subject=topic then subject else subject||' · '||topic end title,completed_at,
    count(*) filter(where choice=answer)::integer correct,
    count(*) filter(where choice is not null and choice<>answer)::integer incorrect,
    round(sum(case when choice is null then 0 when choice=answer then correct_points else -wrong_points end)::numeric / points_divisor,2) score,
    round(question_count::numeric*correct_points / points_divisor,2) max_marks
  from sectional_marks
  group by run_id,attempt_id,exam,subject,topic,completed_at,correct_points,points_divisor,question_count
), runs as materialized (
  select * from full_runs union all select * from sectional_runs
), scored_answers as (
  select f.engine,f.source,q.id::text question_id,f.exam,q.subject,q.topic,
    q.stem->>'text' stem,x.selected_option selected,q.correct_option correct,q.explanation->>'text' explanation,
    f.run_id,f.attempt_id,f.paper_id,f.completed_at,x.time_spent_seconds seconds
  from full_runs f
  join public.mock_responses x on x.session_id=f.run_id and x.user_id=p_user and x.selected_option is not null
  join public.mock_test_items i on i.test_id=f.test_id and i.question_id=x.question_id
  join public.mock_questions q on q.id=i.question_id
  where p_include_mistakes and f.engine='generic'
  union all
  select f.engine,f.source,q.id::text,f.exam,
    case q.section when 'ENGLISH' then 'English' when 'GENERAL_AWARENESS' then 'General Awareness'
      when 'NUMERICAL_ABILITY' then 'Numerical Ability' when 'REASONING_MILITARY_APTITUDE' then 'Reasoning & Military Aptitude' end,
    q.topic,q.stem->>'text',x.selected_option,q.correct_option,q.explanation->>'text',
    f.run_id,f.attempt_id,f.paper_id,f.completed_at,x.time_spent_seconds
  from full_runs f
  join public.afcat_responses x on x.session_id=f.run_id and x.user_id=p_user and x.selected_option is not null
  join public.afcat_test_items i on i.test_id=f.test_id and i.question_id=x.question_id
  join public.afcat_questions q on q.id=i.question_id
  where p_include_mistakes and f.engine='afcat'
  union all
  select 'sectional','sectional',m.question_id,case m.exam when 'CAPF' then 'CAPF-AC' else m.exam end,
    m.subject,coalesce(nullif(m.body->>'subtopic',''),m.topic),m.body->>'stem',m.choice,m.answer,
    m.body->>'explanation',m.run_id,m.attempt_id,null,m.completed_at,null
  from sectional_marks m where p_include_mistakes and m.choice is not null and m.answer in ('A','B','C','D')
), latest_answers as (
  select distinct on (engine,question_id) *
  from scored_answers
  order by engine,question_id,completed_at desc,run_id desc
), unresolved as materialized (
  select * from latest_answers where selected<>correct
), mistake_groups as (
  select distinct on (source,exam,subject,topic) source,exam,subject,topic,engine,run_id,attempt_id,paper_id,
    (count(*) over(partition by source,exam,subject,topic))::integer count
  from unresolved
  order by source,exam,subject,topic,completed_at desc,engine,question_id
), recent as (
  select * from unresolved order by completed_at desc,engine,question_id limit 20
), run_rollups as (
  select modes.scope,modes.source,counts.count,to_jsonb(latest) latest
  from (values ('all','full'),('all','sectional'),('afcat','full'),('afcat','sectional')) modes(scope,source)
  cross join lateral (select count(*)::integer count from runs r
    where r.source=modes.source and (modes.scope='all' or r.exam='AFCAT')) counts
  left join lateral (select r.engine,r.run_id,r.attempt_id,r.exam,r.paper_id,r.title,r.completed_at,r.correct,r.incorrect,r.score,r.max_marks
    from runs r where r.source=modes.source and (modes.scope='all' or r.exam='AFCAT')
    order by r.completed_at desc,r.run_id desc limit 1) latest on true
)
select jsonb_build_object(
  'unresolved',(select count(*) from unresolved),
  'groups',coalesce((select jsonb_agg(to_jsonb(g)) from mistake_groups g),'[]'::jsonb),
  'recent',coalesce((select jsonb_agg(to_jsonb(v) order by v.completed_at desc,v.engine,v.question_id) from recent v),'[]'::jsonb),
  'rollups',(select jsonb_agg(to_jsonb(s)) from run_rollups s)
)
$$;

revoke all on function public.dp_learner_mock_insights(uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.dp_learner_mock_insights(uuid,text,boolean) to service_role;

-- Historical analysis must match the authenticated owner, exact attempt and final run.
create or replace function public.dp_sectional_archived_result(p_user uuid,p_attempt uuid,p_run uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select public.dp_sectional_result(p_user,r.id) || jsonb_build_object(
    'submittedAt',r.submitted_at,'runNumber',r.run_no,'correctPoints',r.correct_points,
    'wrongPoints',r.wrong_points,'pointsDivisor',r.points_divisor)
  from dp_sectional.attempt_run r
  where r.id=p_run and r.attempt_id=p_attempt and r.user_id=p_user and r.submitted_at is not null
$$;

revoke all on function public.dp_sectional_archived_result(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.dp_sectional_archived_result(uuid,uuid,uuid) to service_role;

commit;
