-- Isolated staging only: prepare playable founder preview without wallet writes.
begin;
create table if not exists dp_sectional.playable_preview_reviewers (
  user_id uuid primary key references auth.users(id)
);
alter table dp_sectional.playable_preview_reviewers enable row level security;
revoke all on dp_sectional.playable_preview_reviewers from public,anon,authenticated;

-- Zero cost is valid only for the isolated preview release; normal prices are unchanged.
do $m$
begin
  if not exists(select 1 from pg_constraint where conrelid='dp_sectional.owned_attempt'::regclass and conname='sectional_price_or_isolated_preview') then
    alter table dp_sectional.owned_attempt add constraint sectional_price_or_isolated_preview check (
      (release_id='dp-sec-20261211-playable' and charged_coins=0) or
      (release_id<>'dp-sec-20261211-playable' and ((question_count=25 and charged_coins=10) or (question_count=50 and charged_coins=15)))
    );
    alter table dp_sectional.owned_attempt drop constraint owned_attempt_check;
  end if;
end
$m$;

create or replace function public.dp_sectional_preview_start(
 p_user uuid,p_request uuid,p_release text,p_exam text,p_subject text,p_topic text,p_kind text,p_count integer
) returns jsonb language plpgsql security definer set search_path='' as $fn$
declare a dp_sectional.owned_attempt%rowtype; chosen text[]; n integer;
begin
 if p_release is distinct from 'dp-sec-20261211-playable' or p_user is null or p_request is null
    or p_exam is null or p_exam not in ('NDA','CDS','CAPF','AFCAT')
    or p_kind is null or p_kind not in ('mixed','topic') or p_count is null or p_count not in (25,50)
    or p_subject is null or p_topic is null then return jsonb_build_object('status','unavailable'); end if;
 if not exists(select 1 from dp_sectional.playable_preview_reviewers where user_id=p_user) then
    return jsonb_build_object('status','unavailable'); end if;
 perform pg_advisory_xact_lock(hashtextextended('dp-sectional-preview:'||p_user::text,0));
 select * into a from dp_sectional.owned_attempt where user_id=p_user and request_id=p_request;
 if found then
    if (a.release_id,a.exam,a.subject,a.topic,a.kind,a.question_count)
      is distinct from (p_release,p_exam,p_subject,p_topic,p_kind,p_count) then return jsonb_build_object('status','request_mismatch'); end if;
    return jsonb_build_object('status','owned','attemptId',a.id,'charged',0);
 end if;
 perform 1 from dp_sectional.release where release_id=p_release and state='active' for share;
 if not found then return jsonb_build_object('status','unavailable'); end if;
 select array_agg(s.set_id order by s.slot,s.set_id) into chosen from (
   select f.set_id,f.slot from dp_sectional.fixed_set f
   where f.release_id=p_release and f.subject=p_subject and f.topic=p_topic and f.kind=p_kind
     and f.eligible_exams @> array[p_exam] and not exists (
      select 1 from dp_sectional.set_question q join dp_sectional.seen_question x on x.question_id=q.question_id and x.user_id=p_user
      where q.release_id=f.release_id and q.set_id=f.set_id)
   order by f.slot,f.set_id limit (p_count/25)
 ) s;
 if coalesce(cardinality(chosen),0)<>p_count/25 then return jsonb_build_object('status','exhausted'); end if;
 insert into dp_sectional.owned_attempt(user_id,request_id,release_id,exam,subject,topic,kind,question_count,charged_coins,set_ids)
 values(p_user,p_request,p_release,p_exam,p_subject,p_topic,p_kind,p_count,0,chosen) returning * into a;
 insert into dp_sectional.seen_question(user_id,question_id,attempt_id,display_position)
 select p_user,q.question_id,a.id,(row_number() over(order by random(),q.question_id))::integer
 from dp_sectional.set_question q where q.release_id=p_release and q.set_id=any(chosen);
 get diagnostics n=row_count;
 if n<>p_count then raise exception 'Incomplete preview allocation'; end if;
 return jsonb_build_object('status','started','attemptId',a.id,'charged',0);
end
$fn$;
revoke all on function public.dp_sectional_preview_start(uuid,uuid,text,text,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.dp_sectional_preview_start(uuid,uuid,text,text,text,text,text,integer) to service_role;
commit;