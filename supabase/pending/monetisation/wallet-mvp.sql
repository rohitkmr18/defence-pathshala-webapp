-- Review candidate. Deliberately outside the automatic migration directory.
begin;
create schema dp_wallet;
revoke all on schema dp_wallet from public, anon, authenticated;

create table dp_wallet.wallets (
  user_id uuid primary key references auth.users(id) on delete restrict,
  purchased integer not null default 0 check (purchased >= 0),
  promotional integer not null default 0 check (promotional >= 0)
);
create table dp_wallet.ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references dp_wallet.wallets(user_id),
  kind text not null check (kind in ('signup','recharge','purchase')),
  reference text not null,
  purchased integer not null,
  promotional integer not null,
  created_at timestamptz not null default now(),
  unique (user_id, kind, reference),
  check ((kind = 'purchase' and purchased <= 0 and promotional <= 0 and purchased + promotional < 0)
      or (kind <> 'purchase' and purchased >= 0 and promotional >= 0 and purchased + promotional > 0))
);
create table dp_wallet.settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into dp_wallet.settings default values;

create table dp_wallet.recharge_plans (
  code text primary key,
  amount_paise integer not null check (amount_paise > 0),
  purchased integer not null check (purchased > 0),
  promotional integer not null check (promotional >= 0),
  enabled boolean not null default false
);
-- Totals from the canonical Notion brief: 110 / 350 / 600. Inactive by default.
insert into dp_wallet.recharge_plans(code,amount_paise,purchased,promotional)
values ('STARTER',9900,99,11),('POPULAR',29900,299,51),('PRO',49900,499,101);

create table dp_wallet.payment_orders (
  provider_order_id text primary key check (provider_order_id ~ '^order_[A-Za-z0-9]{1,80}$'),
  user_id uuid not null references auth.users(id) on delete restrict,
  plan_code text not null references dp_wallet.recharge_plans(code),
  amount_paise integer not null check (amount_paise > 0),
  purchased integer not null check (purchased > 0),
  promotional integer not null check (promotional >= 0),
  provider_payment_id text unique check (provider_payment_id ~ '^pay_[A-Za-z0-9]{1,80}$'),
  credited_at timestamptz,
  check ((provider_payment_id is null) = (credited_at is null))
);
create table dp_wallet.mock_products (
  test_id uuid primary key references public.mock_tests(id) on delete restrict,
  coin_price integer not null default 40 check (coin_price = 40),
  paid_from timestamptz not null
);
-- Paid sectional products are not implemented yet; seed just the approved tiers.
create table dp_wallet.sectional_prices (
  question_count integer primary key,
  coin_price integer not null,
  check ((question_count = 25 and coin_price = 10) or (question_count = 50 and coin_price = 15))
);
insert into dp_wallet.sectional_prices values (25,10),(50,15);
create table dp_wallet.entitlements (
  user_id uuid not null references auth.users(id) on delete restrict,
  test_id uuid not null references dp_wallet.mock_products(test_id),
  source text not null check (source in ('purchase','grandfathered')),
  created_at timestamptz not null default now(),
  primary key(user_id,test_id)
);

create function public.dp_wallet_claim_signup(p_user uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if not (select enabled from dp_wallet.settings where singleton) then return false; end if;
  if not exists (select 1 from public.profiles p where p.id=p_user and p.onboarding_completed is true)
    then return false; end if;
  insert into dp_wallet.wallets(user_id) values (p_user) on conflict do nothing;
  perform 1 from dp_wallet.wallets where user_id=p_user for update;
  insert into dp_wallet.ledger(user_id,kind,reference,purchased,promotional)
    values(p_user,'signup','welcome-v1',0,50) on conflict do nothing;
  if not found then return false; end if;
  update dp_wallet.wallets set promotional=promotional+50 where user_id=p_user;
  return true;
end $$;

create function public.dp_wallet_register_order(p_user uuid,p_plan text,p_order text,p_amount integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_plan dp_wallet.recharge_plans%rowtype;
begin
  if not (select enabled from dp_wallet.settings where singleton) then return false; end if;
  select * into v_plan from dp_wallet.recharge_plans where code=p_plan and enabled and amount_paise=p_amount;
  if not found then return false; end if;
  insert into dp_wallet.payment_orders(provider_order_id,user_id,plan_code,amount_paise,purchased,promotional)
    values(p_order,p_user,p_plan,v_plan.amount_paise,v_plan.purchased,v_plan.promotional) on conflict do nothing;
  return found;
end $$;

-- Call only after server-side verification of a captured Razorpay payment.
create function public.dp_wallet_credit_captured(p_order text,p_payment text,p_amount integer,p_currency text)
returns text language plpgsql security definer set search_path='' as $$
declare v_order dp_wallet.payment_orders%rowtype;
begin
  if not (select enabled from dp_wallet.settings where singleton) then return 'disabled'; end if;
  select * into v_order from dp_wallet.payment_orders where provider_order_id=p_order for update;
  if not found or p_payment is null or p_amount is distinct from v_order.amount_paise or p_currency is distinct from 'INR'
    then return 'mismatch'; end if;
  if v_order.credited_at is not null then
    if v_order.provider_payment_id=p_payment then return 'already_credited'; end if;
    return 'mismatch';
  end if;
  -- Uniqueness also excludes reusing a payment across concurrent orders.
  begin
    update dp_wallet.payment_orders set provider_payment_id=p_payment,credited_at=now() where provider_order_id=p_order;
  exception when unique_violation then return 'mismatch'; end;
  insert into dp_wallet.wallets(user_id) values (v_order.user_id) on conflict do nothing;
  update dp_wallet.wallets set purchased=purchased+v_order.purchased,promotional=promotional+v_order.promotional
    where user_id=v_order.user_id;
  insert into dp_wallet.ledger(user_id,kind,reference,purchased,promotional)
    values(v_order.user_id,'recharge',p_order,v_order.purchased,v_order.promotional);
  return 'credited';
end $$;

create function public.dp_wallet_mock_access(p_user uuid,p_test uuid,p_buy boolean default false)
returns text language plpgsql security definer set search_path='' as $$
declare v_product dp_wallet.mock_products%rowtype; v_wallet dp_wallet.wallets%rowtype; v_prom integer;
begin
  if not (select enabled from dp_wallet.settings where singleton) then return 'free'; end if;
  select p.* into v_product from dp_wallet.mock_products p
    join public.mock_tests t on t.id=p.test_id
    where p.test_id=p_test and p.paid_from <= now() and t.status='PUBLISHED';
  if not found then return 'free'; end if;
  if exists(select 1 from public.profiles p where p.id=p_user and p.role='admin') then return 'admin'; end if;
  if exists(select 1 from dp_wallet.entitlements where user_id=p_user and test_id=p_test) then return 'owned'; end if;
  if exists(select 1 from public.mock_sessions where user_id=p_user and test_id=p_test and started_at<v_product.paid_from) then
    insert into dp_wallet.entitlements(user_id,test_id,source) values(p_user,p_test,'grandfathered') on conflict do nothing;
    return 'grandfathered';
  end if;
  if p_buy is distinct from true then return 'locked'; end if;
  insert into dp_wallet.wallets(user_id) values (p_user) on conflict do nothing;
  select * into v_wallet from dp_wallet.wallets where user_id=p_user for update;
  if exists(select 1 from dp_wallet.entitlements where user_id=p_user and test_id=p_test) then return 'owned'; end if;
  if v_wallet.purchased::bigint + v_wallet.promotional < v_product.coin_price then return 'insufficient'; end if;
  v_prom := least(v_wallet.promotional,v_product.coin_price);
  insert into dp_wallet.entitlements(user_id,test_id,source) values(p_user,p_test,'purchase');
  update dp_wallet.wallets set promotional=promotional-v_prom,purchased=purchased-(v_product.coin_price-v_prom)
    where user_id=p_user;
  insert into dp_wallet.ledger(user_id,kind,reference,purchased,promotional)
    values(p_user,'purchase',p_test::text,-(v_product.coin_price-v_prom),-v_prom);
  return 'purchased';
end $$;

create function public.dp_wallet_review_snapshot(p_user uuid) returns jsonb
language sql stable security definer set search_path='' as $$
select case when not (select enabled from dp_wallet.settings where singleton) then null else
  jsonb_build_object(
    'balance', coalesce((select jsonb_build_object('purchased',purchased,'promotional',promotional)
      from dp_wallet.wallets where user_id=p_user),jsonb_build_object('purchased',0,'promotional',0)),
    'ledger', coalesce((select jsonb_agg(to_jsonb(l) order by l.id desc) from (
      select id,kind,purchased,promotional,created_at from dp_wallet.ledger where user_id=p_user order by id desc limit 25
    ) l),'[]'::jsonb),
    'plans', coalesce((select jsonb_agg(to_jsonb(p) order by p.amount_paise) from (
      select code,amount_paise,purchased,promotional from dp_wallet.recharge_plans where enabled
    ) p),'[]'::jsonb)
  ) end;
$$;

create function public.dp_wallet_owns_order(p_user uuid,p_order text) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from dp_wallet.payment_orders where user_id=p_user and provider_order_id=p_order)
$$;

revoke all on function public.dp_wallet_claim_signup(uuid), public.dp_wallet_register_order(uuid,text,text,integer),
  public.dp_wallet_credit_captured(text,text,integer,text), public.dp_wallet_mock_access(uuid,uuid,boolean),
  public.dp_wallet_review_snapshot(uuid), public.dp_wallet_owns_order(uuid,text)
  from public, anon, authenticated;
grant execute on function public.dp_wallet_claim_signup(uuid), public.dp_wallet_register_order(uuid,text,text,integer),
  public.dp_wallet_credit_captured(text,text,integer,text), public.dp_wallet_mock_access(uuid,uuid,boolean) to service_role;
commit;
