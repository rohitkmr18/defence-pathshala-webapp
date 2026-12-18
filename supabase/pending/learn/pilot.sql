-- Private staging only. Apply once. No automatic grants, seeds or live wallet changes.
begin;
create schema dp_learn;
revoke all on schema dp_learn from public, anon, authenticated;
create table dp_learn.course(id text primary key, title text not null);
create table dp_learn.module(id text primary key, title text not null);
create table dp_learn.curriculum(
 course text references dp_learn.course, module text references dp_learn.module,
 ordinal int not null, primary key(course,module), unique(course,ordinal));
create table dp_learn.activity(
 id text primary key, module text not null references dp_learn.module,
 ordinal int not null, lesson text not null,
 kind text not null check(kind in ('video','reading','quiz','assessment')),
 duration int, assets text[] not null default '{}', unique(module,ordinal),
 check(case kind when 'video' then duration is not null and duration between 1 and 7200 and cardinality(assets)=1
 when 'reading' then cardinality(assets)>0 else cardinality(assets)=0 end));
create table dp_learn.question(
 activity text references dp_learn.activity, ordinal int, stem text not null,
 options text[] not null check(cardinality(options)=4), correct int not null check(correct between 0 and 3),
 explanation text not null, primary key(activity,ordinal));
create table dp_learn.access(
 learner uuid references auth.users on delete cascade,course text references dp_learn.course,
 expires_at timestamptz not null,primary key(learner,course));
create table dp_learn.progress(
 learner uuid references auth.users on delete cascade,activity text references dp_learn.activity,
 position_sec int not null default 0, watched int[] not null default '{}',
 complete boolean not null default false, updated timestamptz not null default now(),
 primary key(learner,activity));
create table dp_learn.attempt(
 learner uuid references auth.users on delete cascade,activity text references dp_learn.activity,
 request_id uuid,answers jsonb not null,score int not null,submitted timestamptz not null default now(),
 primary key(learner,request_id));
create index learn_last_attempt on dp_learn.attempt(learner,activity,submitted desc);
do $$
declare t text;
begin
 foreach t in array array['course','module','curriculum','activity','question','access','progress','attempt'] loop
 execute format('alter table dp_learn.%I enable row level security',t);
 end loop;
end $$;

-- Only the server role may invoke this. The route derives learner from verified auth.
create function public.dp_pilot(p_user uuid, p_action text, p_course text default null,
 p_id text default null, p_data jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = pg_catalog,dp_learn as $$
declare
 a activity; n int; points int; passed boolean:=false; ticks int[]:='{}'; sec int;
 rid uuid; saved attempt; review jsonb;
begin
 if p_action='list' then
 return coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'title',c.title,
 'total',z.total,'done',z.done,'resume',z.latest) order by z.recent desc nulls last,c.id)
 from course c join access x on x.course=c.id
 cross join lateral (
 select count(*) total,count(*) filter(where p.complete) done,
 (array_agg(t.id order by p.updated desc nulls last,m.ordinal,t.ordinal))[1] latest,max(p.updated) recent
 from curriculum m join activity t on t.module=m.module
 left join progress p on p.activity=t.id and p.learner=p_user where m.course=c.id
 ) z where x.learner=p_user and x.expires_at>now() and z.total>0),'[]'::jsonb);
 end if;
 if not exists(select from access where learner=p_user and course=p_course and expires_at>now())
 then raise insufficient_privilege; end if;
 if p_action='outline' then
 return coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'module',b.title,'lesson',t.lesson,
 'kind',t.kind,'complete',coalesce(p.complete,false),'duration',t.duration)
 order by m.ordinal,t.ordinal)
 from curriculum m join module b on b.id=m.module join activity t on t.module=m.module
 left join progress p on p.activity=t.id and p.learner=p_user where m.course=p_course),'[]'::jsonb);
 end if;
 select t.* into strict a from activity t join curriculum m on m.module=t.module
 where t.id=p_id and m.course=p_course;
 if p_action='open' then
 insert into progress(learner,activity) values(p_user,p_id)
 on conflict(learner,activity) do update set updated=now() returning position_sec into sec;
 select * into saved from attempt where learner=p_user and activity=p_id order by submitted desc limit 1;
 if found then
 select jsonb_agg(jsonb_build_object('correct',correct,'explanation',explanation) order by ordinal)
 into review from question where activity=p_id;
 end if;
 return jsonb_build_object('previous',case when review is not null then
 jsonb_build_object('answers',saved.answers,'score',saved.score,'review',review,
 'complete',a.kind='quiz' or saved.score*10>=jsonb_array_length(review)*7) end,'position',sec,'assets',a.assets,'questions',coalesce(
 (select jsonb_agg(jsonb_build_object('stem',q.stem,'options',q.options) order by q.ordinal)
 from question q where q.activity=p_id),'[]'::jsonb));
 elsif p_action='watch' and a.kind='video' then
 sec:=(p_data->>'position')::int;
 if sec is null or sec<0 or sec>a.duration or jsonb_array_length(p_data->'ticks')>30
 then raise invalid_parameter_value; end if;
 select coalesce(array_agg(distinct v::int),'{}') into ticks
 from jsonb_array_elements_text(p_data->'ticks') v where v::int between 0 and a.duration-1;
 update progress set position_sec=sec,
 watched=array(select distinct unnest(watched||ticks))
 where learner=p_user and activity=p_id returning cardinality(watched) into strict n;
 passed:=n*10>=9*a.duration;
 elsif p_action='read' and a.kind='reading' then passed:=true;
 elsif p_action='submit' and a.kind in ('quiz','assessment') then
 rid:=(p_data->>'request')::uuid;
 select count(*),count(*) filter(where p_data->'answers'->(i::int-1)=to_jsonb(correct)),
 jsonb_agg(jsonb_build_object('correct',correct,'explanation',explanation) order by i)
 into n,points,review from (
 select row_number() over(order by ordinal) i,correct,explanation from question where activity=p_id) q;
 if n=0 or jsonb_array_length(p_data->'answers') is distinct from n or exists(
 select from jsonb_array_elements(p_data->'answers') e where e::text not in ('0','1','2','3'))
 then raise invalid_parameter_value; end if;
 insert into attempt(learner,activity,request_id,answers,score)
 values(p_user,p_id,rid,p_data->'answers',points) on conflict do nothing;
 select * into strict saved from attempt where learner=p_user and request_id=rid;
 if saved.activity<>p_id or saved.answers<>p_data->'answers' then raise invalid_parameter_value; end if;
 passed:=a.kind='quiz' or points*10>=7*n;
 else raise invalid_parameter_value;
 end if;
 update progress set complete=complete or passed
 where learner=p_user and activity=p_id returning complete into strict passed;
 return jsonb_build_object('complete',case when a.kind='assessment' then points*10>=7*n else passed end,'score',points,'review',review);
end $$;
revoke all on function public.dp_pilot(uuid,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.dp_pilot(uuid,text,text,text,jsonb) to service_role;
commit;
