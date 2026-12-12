-- Review/staging only. Apply after held-inventory.sql and wallet.sql.
begin;

create table if not exists dp_sectional.owned_attempt (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  request_id uuid not null,
  release_id text not null references dp_sectional.release(release_id),
  exam text not null,
  subject text not null,
  topic text not null,
  kind text not null check (kind in ('mixed','topic')),
  question_count integer not null check (question_count in (25,50)),
  charged_coins integer not null check (
    (question_count=25 and charged_coins=10) or (question_count=50 and charged_coins=15)
  ),
  set_ids text[] not null check (cardinality(set_ids) = question_count/25),
  created_at timestamptz not null default now(),
  unique (user_id, request_id),
  unique (id,user_id)
);

-- Track exposure across releases and across exam views of the same Bank A batch.
create table if not exists dp_sectional.seen_question (
  user_id uuid not null,
  question_id text not null,
  attempt_id uuid not null,
  primary key (user_id,question_id),
  foreign key (attempt_id,user_id) references dp_sectional.owned_attempt(id,user_id)
);

alter table dp_sectional.owned_attempt enable row level security;
alter table dp_sectional.seen_question enable row level security;
revoke all on dp_sectional.owned_attempt, dp_sectional.seen_question from public, anon, authenticated;

-- The Next server must supply the authenticated user ID and validate explicit consent.
-- No question bodies or answers are returned here. Ownership and charge commit atomically.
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
  insert into dp_sectional.seen_question(user_id,question_id,attempt_id)
    select p_user,q.question_id,v_attempt.id from dp_sectional.set_question q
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

commit;
