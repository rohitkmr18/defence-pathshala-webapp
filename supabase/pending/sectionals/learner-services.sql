-- Preview-only while the player and answer review are being integrated.
begin;
alter table dp_sectional.seen_question add column if not exists display_position integer
  check (display_position between 1 and 50);
create unique index if not exists sectional_attempt_display_order
  on dp_sectional.seen_question(attempt_id,display_position);

create or replace function public.dp_sectional_start(
  p_user uuid, p_request uuid, p_release text, p_exam text,
  p_subject text, p_topic text, p_kind text, p_count integer
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  v_wallet dp_wallet.wallets%rowtype;
  v_attempt dp_sectional.owned_attempt%rowtype;
  v_price integer;
  v_promotional integer;
  v_sets text[];
  v_inserted integer;
begin
  if p_user is null or p_request is null or p_release is null or p_subject is null or p_topic is null
      or p_count is null or p_count not in (25,50)
      or p_exam is null or p_exam not in ('NDA','CDS','CAPF','AFCAT')
      or p_kind is null or p_kind not in ('mixed','topic') then
    return jsonb_build_object('status','invalid_selection');
  end if;
  if not dp_wallet.is_enabled() then return jsonb_build_object('status','disabled'); end if;
  if not exists (select 1 from auth.users u where u.id=p_user) then
    return jsonb_build_object('status','not_signed_in');
  end if;
  insert into dp_wallet.wallets(user_id) values(p_user) on conflict do nothing;
  select w.* into v_wallet from dp_wallet.wallets w where w.user_id=p_user for update;
  select a.* into v_attempt from dp_sectional.owned_attempt a where a.user_id=p_user and a.request_id=p_request;
  if found then
    if (v_attempt.release_id,v_attempt.exam,v_attempt.subject,v_attempt.topic,v_attempt.kind,v_attempt.question_count)
       is distinct from (p_release,p_exam,p_subject,p_topic,p_kind,p_count) then
      return jsonb_build_object('status','request_mismatch');
    end if;
    return jsonb_build_object('status','owned','attemptId',v_attempt.id);
  end if;
  perform 1 from dp_sectional.release r where r.release_id=p_release and r.state='active' for share;
  if not found then return jsonb_build_object('status','unavailable'); end if;
  select p.coin_price into v_price from dp_wallet.sectional_prices p where p.question_count=p_count;
  if not found then return jsonb_build_object('status','unavailable'); end if;
  select array_agg(s.set_id order by s.slot,s.set_id) into v_sets from (
    select s.set_id,s.slot
    from dp_sectional.fixed_set s
    where s.release_id=p_release and s.subject=p_subject and s.topic=p_topic and s.kind=p_kind
      and s.eligible_exams @> array[p_exam]
      and not exists (select 1 from dp_sectional.set_question q
        join dp_sectional.seen_question seen on seen.user_id=p_user and seen.question_id=q.question_id
        where q.release_id=s.release_id and q.set_id=s.set_id)
    order by s.slot,s.set_id limit (p_count/25)
  ) s;
  if coalesce(cardinality(v_sets),0) <> p_count/25 then return jsonb_build_object('status','exhausted'); end if;
  if v_wallet.purchased::bigint + v_wallet.promotional < v_price then
    return jsonb_build_object('status','insufficient','price',v_price);
  end if;
  insert into dp_sectional.owned_attempt(user_id,request_id,release_id,exam,subject,topic,kind,question_count,charged_coins,set_ids)
    values (p_user,p_request,p_release,p_exam,p_subject,p_topic,p_kind,p_count,v_price,v_sets) returning * into v_attempt;
  insert into dp_sectional.seen_question(user_id,question_id,attempt_id,display_position)
    select p_user,q.question_id,v_attempt.id,(row_number() over(order by random(),q.question_id))::integer from dp_sectional.set_question q
    where q.release_id=p_release and q.set_id=any(v_sets);
  get diagnostics v_inserted = row_count;
  if v_inserted <> p_count then raise exception 'Incomplete sectional allocation'; end if;
  v_promotional := least(v_wallet.promotional,v_price);
  update dp_wallet.wallets set promotional=promotional-v_promotional,purchased=purchased-(v_price-v_promotional)
    where user_id=p_user;
  insert into dp_wallet.ledger(user_id,kind,reference,purchased,promotional)
    values(p_user,'purchase','sectional:'||v_attempt.id::text,-(v_price-v_promotional),-v_promotional);
  return jsonb_build_object('status','started','attemptId',v_attempt.id,'charged',v_price);
end;
$$;
revoke all on function public.dp_sectional_start(uuid,uuid,text,text,text,text,text,integer) from public, anon, authenticated;
grant execute on function public.dp_sectional_start(uuid,uuid,text,text,text,text,text,integer) to service_role;



-- This projection contains no question or answer data.
create or replace function public.dp_sectional_availability(p_user uuid, p_release text)
returns jsonb language sql stable security definer set search_path='' as $$
  with wallet as (
    select coalesce((select w.promotional::bigint+w.purchased from dp_wallet.wallets w where w.user_id=p_user),0) balance
  ), scope as (
    select s.*, a.exam,
      not exists(select 1 from dp_sectional.set_question q
        join dp_sectional.seen_question seen on seen.user_id=p_user and seen.question_id=q.question_id
        where q.release_id=s.release_id and q.set_id=s.set_id) unused
    from dp_sectional.fixed_set s
    join dp_sectional.release r on r.release_id=s.release_id
    cross join lateral unnest(s.eligible_exams) a(exam)
    where r.release_id=p_release and r.state='active'
  ), pools as (
    select exam,subject,topic,kind,count(*) total,count(*) filter (where unused) available
    from scope group by exam,subject,topic,kind
  )
  select case when not dp_wallet.is_enabled() or not exists (select 1 from auth.users u where u.id=p_user)
    then null else jsonb_build_object('balance',(select balance from wallet),'pools',
      coalesce((select jsonb_agg(to_jsonb(p) order by p.exam,p.subject,p.topic,p.kind) from pools p),'[]'::jsonb))
    end
$$;

-- Body is explicitly projected. Access only by the signed-in owning learner.
-- Never expose body, source_frozen_record, answer, explanations or proofs from this RPC.
create or replace function public.dp_sectional_attempt(p_user uuid,p_attempt uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('attemptId',a.id,'exam',a.exam,'subject',a.subject,'topic',a.topic,
    'kind',a.kind,'createdAt',a.created_at,'count',a.question_count,'questions',items.list)
  from dp_sectional.owned_attempt a
  cross join lateral (
    select count(*) n, jsonb_agg(jsonb_build_object(
      'id',q.question_id,'position',seen.display_position,'stem',q.body->>'stem',
      'options',jsonb_build_object('A',q.body->'options'->>'A','B',q.body->'options'->>'B',
        'C',q.body->'options'->>'C','D',q.body->'options'->>'D')
    ) order by seen.display_position) list
    from dp_sectional.seen_question seen
    join dp_sectional.set_question q on q.release_id=a.release_id and q.question_id=seen.question_id
    where seen.attempt_id=a.id and seen.user_id=p_user and seen.display_position is not null
  ) items
  where a.user_id=p_user and a.id=p_attempt and items.n=a.question_count
$$;
revoke all on function public.dp_sectional_availability(uuid,text) from public, anon, authenticated;
revoke all on function public.dp_sectional_attempt(uuid,uuid) from public, anon, authenticated;
grant execute on function public.dp_sectional_availability(uuid,text) to service_role;
grant execute on function public.dp_sectional_attempt(uuid,uuid) to service_role;
commit;
