-- Defence Pathshala coin wallet, catalogue and entitlements (production candidate v2).
-- Deliberately outside supabase/migrations: it must be reviewed and applied by an operator
-- (staging first). Ships DISABLED: dp_wallet.settings.enabled = false and every recharge plan is
-- disabled, so applying it changes nothing for learners until an operator flips those flags.
--
-- Money rules implemented here (Notion "Monetisation & Revenue System", 2026-12-07 decision log):
--   * one visible balance, two sources: promotional is always consumed before purchased
--   * no expiry, no transfer, no negative balances; ledger rows are append-only
--   * 3 fixed recharge plans, credited exactly once per verified Razorpay payment
--   * a full mock costs 40 coins and is owned permanently; any session started before the product
--     went paid is grandfathered; admins never pay and never create revenue rows
--   * all money movement runs inside these functions, callable only by service_role
begin;

create schema dp_wallet;
revoke all on schema dp_wallet from public, anon, authenticated;

create table dp_wallet.settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into dp_wallet.settings default values;

create table dp_wallet.wallets (
  user_id uuid primary key references auth.users(id) on delete restrict,
  purchased integer not null default 0 check (purchased >= 0),
  promotional integer not null default 0 check (promotional >= 0)
);

create table dp_wallet.ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references dp_wallet.wallets(user_id),
  kind text not null check (kind in ('signup','recharge','purchase','refund','reversal','admin_adjust')),
  reference text not null check (length(reference) between 1 and 200),
  purchased integer not null,
  promotional integer not null,
  created_at timestamptz not null default now(),
  unique (user_id, kind, reference),
  check (
    (kind = 'purchase' and purchased <= 0 and promotional <= 0 and purchased + promotional < 0)
    or (kind in ('signup','recharge','refund') and purchased >= 0 and promotional >= 0 and purchased + promotional > 0)
    or (kind = 'reversal' and purchased <= 0 and promotional <= 0 and purchased + promotional < 0)
    or (kind = 'admin_adjust' and purchased + promotional <> 0)
  )
);

create table dp_wallet.admin_audit (
  id bigint generated always as identity primary key,
  actor uuid not null references auth.users(id) on delete restrict,
  action text not null,
  target_user uuid references auth.users(id) on delete restrict,
  reference text not null,
  reason text not null check (length(btrim(reason)) between 3 and 500),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (action, reference)
);

-- Ledger and audit are append-only. Corrections are compensating rows, never edits.
create function dp_wallet.forbid_change() returns trigger language plpgsql set search_path='' as $$
begin raise exception 'dp_wallet % is append-only', tg_table_name using errcode = '42501'; end $$;
create trigger ledger_append_only before update or delete on dp_wallet.ledger
  for each row execute function dp_wallet.forbid_change();
create trigger ledger_no_truncate before truncate on dp_wallet.ledger
  for each statement execute function dp_wallet.forbid_change();
create trigger audit_append_only before update or delete on dp_wallet.admin_audit
  for each row execute function dp_wallet.forbid_change();
create trigger audit_no_truncate before truncate on dp_wallet.admin_audit
  for each statement execute function dp_wallet.forbid_change();

-- One signup bonus per normalised e-mail identity (plus-tags and gmail dots collapse).
create table dp_wallet.signup_claims (
  email_key text primary key,
  user_id uuid not null unique references auth.users(id) on delete restrict,
  claimed_at timestamptz not null default now()
);

create table dp_wallet.recharge_plans (
  code text primary key,
  amount_paise integer not null check (amount_paise > 0),
  purchased integer not null check (purchased > 0),
  promotional integer not null check (promotional >= 0),
  enabled boolean not null default false
);
-- Canonical totals: 110 / 350 / 600. Disabled until an operator enables them.
insert into dp_wallet.recharge_plans(code, amount_paise, purchased, promotional)
values ('STARTER', 9900, 99, 11), ('POPULAR', 29900, 299, 51), ('PRO', 49900, 499, 101);

create table dp_wallet.payment_orders (
  provider_order_id text primary key check (provider_order_id ~ '^order_[A-Za-z0-9]{1,80}$'),
  user_id uuid not null references auth.users(id) on delete restrict,
  plan_code text not null references dp_wallet.recharge_plans(code),
  amount_paise integer not null check (amount_paise > 0),
  purchased integer not null check (purchased > 0),
  promotional integer not null check (promotional >= 0),
  provider_payment_id text unique check (provider_payment_id ~ '^pay_[A-Za-z0-9]{1,80}$'),
  credited_at timestamptz,
  reversed_at timestamptz,
  created_at timestamptz not null default now(),
  check ((provider_payment_id is null) = (credited_at is null)),
  check (reversed_at is null or credited_at is not null)
);

-- Paid full mocks of either engine. engine 'mock' = public.mock_tests, 'afcat' = public.afcat_tests.
create table dp_wallet.products (
  engine text not null check (engine in ('mock', 'afcat')),
  test_id uuid not null,
  coin_price integer not null default 40 check (coin_price = 40),
  paid_from timestamptz not null,
  active boolean not null default true,
  primary key (engine, test_id)
);

create table dp_wallet.entitlements (
  user_id uuid not null references auth.users(id) on delete restrict,
  engine text not null,
  test_id uuid not null,
  source text not null check (source in ('purchase', 'grandfathered')),
  created_at timestamptz not null default now(),
  primary key (user_id, engine, test_id),
  foreign key (engine, test_id) references dp_wallet.products(engine, test_id)
);

-- Approved sectional tiers, recorded only. Selling them needs the Question Factory (not built).
create table dp_wallet.sectional_prices (
  question_count integer primary key,
  coin_price integer not null,
  check ((question_count = 25 and coin_price = 10) or (question_count = 50 and coin_price = 15))
);
insert into dp_wallet.sectional_prices values (25, 10), (50, 15);

alter table dp_wallet.settings enable row level security;
alter table dp_wallet.wallets enable row level security;
alter table dp_wallet.ledger enable row level security;
alter table dp_wallet.admin_audit enable row level security;
alter table dp_wallet.signup_claims enable row level security;
alter table dp_wallet.recharge_plans enable row level security;
alter table dp_wallet.payment_orders enable row level security;
alter table dp_wallet.products enable row level security;
alter table dp_wallet.entitlements enable row level security;
alter table dp_wallet.sectional_prices enable row level security;

-- ---------------------------------------------------------------------------------------------
-- Internal helpers (not granted to any API role).
-- ---------------------------------------------------------------------------------------------
create function dp_wallet.is_enabled() returns boolean language sql stable set search_path='' as $$
  select enabled from dp_wallet.settings where singleton
$$;

create function dp_wallet.is_admin(p_user uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.profiles p where p.id = p_user and p.role = 'admin')
$$;

create function dp_wallet.email_key(p_email text) returns text language sql immutable set search_path='' as $$
  select case
    when p_email is null or position('@' in p_email) = 0 then null
    when lower(split_part(p_email, '@', 2)) in ('gmail.com', 'googlemail.com')
      then replace(split_part(lower(split_part(p_email, '@', 1)), '+', 1), '.', '') || '@gmail.com'
    else split_part(lower(split_part(p_email, '@', 1)), '+', 1) || '@' || lower(split_part(p_email, '@', 2))
  end
$$;

create function dp_wallet.had_session(p_user uuid, p_engine text, p_test uuid, p_before timestamptz)
returns boolean language plpgsql stable security definer set search_path='' as $$
declare r boolean := false;
begin
  if p_engine = 'mock' then
    select exists(select 1 from public.mock_sessions s
      where s.user_id = p_user and s.test_id = p_test and s.started_at < p_before) into r;
  elsif p_engine = 'afcat' and to_regclass('public.afcat_sessions') is not null then
    execute 'select exists(select 1 from public.afcat_sessions s where s.user_id = $1 and s.test_id = $2 and s.started_at < $3)'
      into r using p_user, p_test, p_before;
  end if;
  return coalesce(r, false);
end $$;

-- Read-only access state: free | admin | owned | grandfathered | locked.
create function dp_wallet.access_state(p_user uuid, p_engine text, p_test uuid)
returns text language plpgsql stable security definer set search_path='' as $$
declare v_from timestamptz; v_active boolean;
begin
  select p.paid_from, p.active into v_from, v_active
    from dp_wallet.products p where p.engine = p_engine and p.test_id = p_test;
  if not found or not v_active or v_from > now() then return 'free'; end if;
  if dp_wallet.is_admin(p_user) then return 'admin'; end if;
  if exists(select 1 from dp_wallet.entitlements e
    where e.user_id = p_user and e.engine = p_engine and e.test_id = p_test) then return 'owned'; end if;
  if dp_wallet.had_session(p_user, p_engine, p_test, v_from) then return 'grandfathered'; end if;
  return 'locked';
end $$;

-- ---------------------------------------------------------------------------------------------
-- Learner operations (service_role only; the route handler supplies the verified user id).
-- ---------------------------------------------------------------------------------------------
-- Returns: claimed | already_claimed | not_eligible | duplicate_identity | disabled
create function public.dp_wallet_claim_signup(p_user uuid) returns text
language plpgsql security definer set search_path='' as $$
declare v_email text; v_confirmed timestamptz; v_key text;
begin
  if not dp_wallet.is_enabled() then return 'disabled'; end if;
  if not exists(select 1 from public.profiles p where p.id = p_user and p.onboarding_completed is true) then
    return 'not_eligible';
  end if;
  select u.email, u.email_confirmed_at into v_email, v_confirmed from auth.users u where u.id = p_user;
  v_key := dp_wallet.email_key(v_email);
  if v_key is null or v_confirmed is null then return 'not_eligible'; end if;
  insert into dp_wallet.wallets(user_id) values (p_user) on conflict do nothing;
  perform 1 from dp_wallet.wallets w where w.user_id = p_user for update;
  if exists(select 1 from dp_wallet.signup_claims c where c.user_id = p_user) then return 'already_claimed'; end if;
  begin
    insert into dp_wallet.signup_claims(email_key, user_id) values (v_key, p_user);
  exception when unique_violation then
    return 'duplicate_identity';
  end;
  insert into dp_wallet.ledger(user_id, kind, reference, purchased, promotional)
    values (p_user, 'signup', 'welcome-v1', 0, 50);
  update dp_wallet.wallets set promotional = promotional + 50 where user_id = p_user;
  return 'claimed';
end $$;

create function public.dp_wallet_register_order(p_user uuid, p_plan text, p_order text, p_amount integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_plan dp_wallet.recharge_plans%rowtype;
begin
  if not dp_wallet.is_enabled() then return false; end if;
  select * into v_plan from dp_wallet.recharge_plans r
    where r.code = p_plan and r.enabled and r.amount_paise = p_amount;
  if not found then return false; end if;
  insert into dp_wallet.payment_orders(provider_order_id, user_id, plan_code, amount_paise, purchased, promotional)
    values (p_order, p_user, p_plan, v_plan.amount_paise, v_plan.purchased, v_plan.promotional)
    on conflict do nothing;
  return found;
end $$;

-- Call only after server-side verification of a captured Razorpay payment (callback refetch or
-- signed webhook). Returns credited | already_credited | mismatch | disabled.
create function public.dp_wallet_credit_captured(p_order text, p_payment text, p_amount integer, p_currency text)
returns text language plpgsql security definer set search_path='' as $$
declare v_order dp_wallet.payment_orders%rowtype;
begin
  if not dp_wallet.is_enabled() then return 'disabled'; end if;
  select * into v_order from dp_wallet.payment_orders o where o.provider_order_id = p_order for update;
  if not found or p_payment is null or p_amount is distinct from v_order.amount_paise
     or p_currency is distinct from 'INR' then return 'mismatch'; end if;
  if v_order.credited_at is not null then
    if v_order.provider_payment_id = p_payment then return 'already_credited'; end if;
    return 'mismatch';
  end if;
  begin
    update dp_wallet.payment_orders set provider_payment_id = p_payment, credited_at = now()
      where provider_order_id = p_order;
  exception when unique_violation then return 'mismatch'; end;
  insert into dp_wallet.wallets(user_id) values (v_order.user_id) on conflict do nothing;
  update dp_wallet.wallets set purchased = purchased + v_order.purchased, promotional = promotional + v_order.promotional
    where user_id = v_order.user_id;
  insert into dp_wallet.ledger(user_id, kind, reference, purchased, promotional)
    values (v_order.user_id, 'recharge', p_order, v_order.purchased, v_order.promotional);
  return 'credited';
end $$;

-- Returns: free | admin | owned | grandfathered | locked | insufficient | purchased
create function public.dp_wallet_mock_access(p_user uuid, p_engine text, p_test uuid, p_buy boolean default false)
returns text language plpgsql security definer set search_path='' as $$
declare v_state text; v_price integer; v_wallet dp_wallet.wallets%rowtype; v_prom integer; v_n integer;
begin
  if not dp_wallet.is_enabled() then return 'free'; end if;
  v_state := dp_wallet.access_state(p_user, p_engine, p_test);
  if v_state = 'grandfathered' then
    insert into dp_wallet.entitlements(user_id, engine, test_id, source)
      values (p_user, p_engine, p_test, 'grandfathered') on conflict do nothing;
    return v_state;
  end if;
  if v_state <> 'locked' or p_buy is distinct from true then return v_state; end if;
  insert into dp_wallet.wallets(user_id) values (p_user) on conflict do nothing;
  select * into v_wallet from dp_wallet.wallets w where w.user_id = p_user for update;
  if exists(select 1 from dp_wallet.entitlements e
    where e.user_id = p_user and e.engine = p_engine and e.test_id = p_test) then return 'owned'; end if;
  select p.coin_price into v_price from dp_wallet.products p where p.engine = p_engine and p.test_id = p_test;
  if v_wallet.purchased::bigint + v_wallet.promotional < v_price then return 'insufficient'; end if;
  v_prom := least(v_wallet.promotional, v_price);
  select count(*) + 1 into v_n from dp_wallet.ledger l
    where l.user_id = p_user and l.kind = 'purchase' and l.reference like p_engine || ':' || p_test::text || ':%';
  insert into dp_wallet.entitlements(user_id, engine, test_id, source) values (p_user, p_engine, p_test, 'purchase');
  update dp_wallet.wallets set promotional = promotional - v_prom, purchased = purchased - (v_price - v_prom)
    where user_id = p_user;
  insert into dp_wallet.ledger(user_id, kind, reference, purchased, promotional)
    values (p_user, 'purchase', p_engine || ':' || p_test::text || ':' || v_n, -(v_price - v_prom), -v_prom);
  return 'purchased';
end $$;

create function public.dp_wallet_owns_order(p_user uuid, p_order text) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from dp_wallet.payment_orders o where o.user_id = p_user and o.provider_order_id = p_order)
$$;

-- Learner view: balance, recent ledger, enabled plans, paid mocks with this learner's access state.
create function public.dp_wallet_snapshot(p_user uuid) returns jsonb
language sql stable security definer set search_path='' as $$
select case when not dp_wallet.is_enabled() then null else jsonb_build_object(
  'balance', coalesce((select jsonb_build_object('purchased', w.purchased, 'promotional', w.promotional)
    from dp_wallet.wallets w where w.user_id = p_user), jsonb_build_object('purchased', 0, 'promotional', 0)),
  'ledger', coalesce((select jsonb_agg(to_jsonb(l) order by l.id desc) from (
    select id, kind, purchased, promotional, created_at from dp_wallet.ledger
    where user_id = p_user order by id desc limit 50) l), '[]'::jsonb),
  'plans', coalesce((select jsonb_agg(to_jsonb(r) order by r.amount_paise) from (
    select code, amount_paise, purchased, promotional from dp_wallet.recharge_plans where enabled) r), '[]'::jsonb),
  'products', coalesce((select jsonb_agg(to_jsonb(x) order by x.engine, x.test_id) from (
    select p.engine, p.test_id, p.coin_price, dp_wallet.access_state(p_user, p.engine, p.test_id) as access
    from dp_wallet.products p where p.active and p.paid_from <= now()) x), '[]'::jsonb),
  'signup_claimed', exists(select 1 from dp_wallet.signup_claims c where c.user_id = p_user)
) end
$$;

-- ---------------------------------------------------------------------------------------------
-- Admin operations. Each re-verifies the actor's database role and writes an audit row.
-- ---------------------------------------------------------------------------------------------
create function public.dp_wallet_admin_adjust(p_actor uuid, p_user uuid, p_purchased integer,
  p_promotional integer, p_reason text, p_reference text) returns text
language plpgsql security definer set search_path='' as $$
declare v_w dp_wallet.wallets%rowtype;
begin
  if not dp_wallet.is_enabled() then return 'disabled'; end if;
  if not dp_wallet.is_admin(p_actor) then return 'forbidden'; end if;
  if p_purchased + p_promotional = 0 then return 'invalid'; end if;
  if exists(select 1 from dp_wallet.admin_audit a where a.action = 'adjust' and a.reference = p_reference) then
    return 'duplicate';
  end if;
  if not exists(select 1 from auth.users u where u.id = p_user) then return 'invalid'; end if;
  insert into dp_wallet.wallets(user_id) values (p_user) on conflict do nothing;
  select * into v_w from dp_wallet.wallets w where w.user_id = p_user for update;
  if v_w.purchased + p_purchased < 0 or v_w.promotional + p_promotional < 0 then return 'insufficient'; end if;
  insert into dp_wallet.admin_audit(actor, action, target_user, reference, reason, details)
    values (p_actor, 'adjust', p_user, p_reference, p_reason,
      jsonb_build_object('purchased', p_purchased, 'promotional', p_promotional));
  update dp_wallet.wallets set purchased = purchased + p_purchased, promotional = promotional + p_promotional
    where user_id = p_user;
  insert into dp_wallet.ledger(user_id, kind, reference, purchased, promotional)
    values (p_user, 'admin_adjust', p_reference, p_purchased, p_promotional);
  return 'adjusted';
end $$;

-- Restore the coins of one purchase (support remedy for non-delivery) and withdraw its entitlement.
create function public.dp_wallet_admin_refund_purchase(p_actor uuid, p_user uuid, p_engine text,
  p_test uuid, p_reason text) returns text
language plpgsql security definer set search_path='' as $$
declare v_l dp_wallet.ledger%rowtype; v_ref text;
begin
  if not dp_wallet.is_enabled() then return 'disabled'; end if;
  if not dp_wallet.is_admin(p_actor) then return 'forbidden'; end if;
  perform 1 from dp_wallet.wallets w where w.user_id = p_user for update;
  select l.* into v_l from dp_wallet.ledger l
    where l.user_id = p_user and l.kind = 'purchase' and l.reference like p_engine || ':' || p_test::text || ':%'
      and not exists(select 1 from dp_wallet.ledger r where r.user_id = l.user_id and r.kind = 'refund'
        and r.reference = 'refund:' || l.id)
    order by l.id desc limit 1;
  if not found then return 'nothing_to_refund'; end if;
  v_ref := 'refund:' || v_l.id;
  insert into dp_wallet.admin_audit(actor, action, target_user, reference, reason, details)
    values (p_actor, 'refund_purchase', p_user, v_ref, p_reason,
      jsonb_build_object('engine', p_engine, 'test_id', p_test));
  update dp_wallet.wallets set purchased = purchased - v_l.purchased, promotional = promotional - v_l.promotional
    where user_id = p_user;
  insert into dp_wallet.ledger(user_id, kind, reference, purchased, promotional)
    values (p_user, 'refund', v_ref, -v_l.purchased, -v_l.promotional);
  delete from dp_wallet.entitlements e
    where e.user_id = p_user and e.engine = p_engine and e.test_id = p_test and e.source = 'purchase';
  return 'refunded';
end $$;

-- Undo the coin credit of a recharge whose payment was refunded or charged back at the gateway.
-- Mechanism only: the commercial policy for partly spent recharges belongs to counsel. If the
-- credited coins are no longer all present it refuses and leaves the case to manual handling.
create function public.dp_wallet_admin_reverse_recharge(p_actor uuid, p_order text, p_reason text) returns text
language plpgsql security definer set search_path='' as $$
declare v_o dp_wallet.payment_orders%rowtype; v_w dp_wallet.wallets%rowtype;
begin
  if not dp_wallet.is_enabled() then return 'disabled'; end if;
  if not dp_wallet.is_admin(p_actor) then return 'forbidden'; end if;
  select * into v_o from dp_wallet.payment_orders o where o.provider_order_id = p_order for update;
  if not found or v_o.credited_at is null then return 'not_credited'; end if;
  if v_o.reversed_at is not null then return 'already_reversed'; end if;
  select * into v_w from dp_wallet.wallets w where w.user_id = v_o.user_id for update;
  if v_w.purchased < v_o.purchased or v_w.promotional < v_o.promotional then return 'coins_already_spent'; end if;
  insert into dp_wallet.admin_audit(actor, action, target_user, reference, reason, details)
    values (p_actor, 'reverse_recharge', v_o.user_id, p_order, p_reason,
      jsonb_build_object('purchased', v_o.purchased, 'promotional', v_o.promotional));
  update dp_wallet.wallets set purchased = purchased - v_o.purchased, promotional = promotional - v_o.promotional
    where user_id = v_o.user_id;
  insert into dp_wallet.ledger(user_id, kind, reference, purchased, promotional)
    values (v_o.user_id, 'reversal', p_order, -v_o.purchased, -v_o.promotional);
  update dp_wallet.payment_orders set reversed_at = now() where provider_order_id = p_order;
  return 'reversed';
end $$;

-- Put a mock or AFCAT test on (or take it off) the paid catalogue without a code deploy.
create function public.dp_wallet_admin_set_product(p_actor uuid, p_engine text, p_test uuid,
  p_paid_from timestamptz, p_active boolean, p_reason text) returns text
language plpgsql security definer set search_path='' as $$
declare v_ok boolean := false;
begin
  if not dp_wallet.is_admin(p_actor) then return 'forbidden'; end if;
  if p_engine = 'mock' then
    select exists(select 1 from public.mock_tests t where t.id = p_test and t.status = 'PUBLISHED') into v_ok;
  elsif p_engine = 'afcat' and to_regclass('public.afcat_tests') is not null then
    execute 'select exists(select 1 from public.afcat_tests t where t.id = $1 and t.status = ''PUBLISHED'' and t.kind = ''FULL_MOCK'')'
      into v_ok using p_test;
  end if;
  if not v_ok then return 'unknown_test'; end if;
  insert into dp_wallet.products(engine, test_id, paid_from, active)
    values (p_engine, p_test, p_paid_from, p_active)
    on conflict (engine, test_id) do update set paid_from = excluded.paid_from, active = excluded.active;
  insert into dp_wallet.admin_audit(actor, action, reference, reason, details)
    values (p_actor, 'set_product', p_engine || ':' || p_test::text || ':' || extract(epoch from clock_timestamp())::text,
      p_reason, jsonb_build_object('engine', p_engine, 'test_id', p_test, 'paid_from', p_paid_from, 'active', p_active));
  return 'ok';
end $$;

-- Revenue and liability view for /admin/monetisation. Admin accounts are excluded everywhere;
-- promotional coins are reported separately and are never revenue.
create function public.dp_wallet_admin_summary(p_actor uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not dp_wallet.is_admin(p_actor) then return null; end if;
  return jsonb_build_object(
    'enabled', dp_wallet.is_enabled(),
    'recharge', jsonb_build_object(
      'orders_credited', (select count(*) from dp_wallet.payment_orders o
        where o.credited_at is not null and not dp_wallet.is_admin(o.user_id)),
      'orders_reversed', (select count(*) from dp_wallet.payment_orders o
        where o.reversed_at is not null and not dp_wallet.is_admin(o.user_id)),
      'gross_paise', coalesce((select sum(o.amount_paise) from dp_wallet.payment_orders o
        where o.credited_at is not null and not dp_wallet.is_admin(o.user_id)), 0),
      'net_paise', coalesce((select sum(o.amount_paise) from dp_wallet.payment_orders o
        where o.credited_at is not null and o.reversed_at is null and not dp_wallet.is_admin(o.user_id)), 0),
      'paying_users', (select count(distinct o.user_id) from dp_wallet.payment_orders o
        where o.credited_at is not null and not dp_wallet.is_admin(o.user_id)),
      'repeat_users', (select count(*) from (select o.user_id from dp_wallet.payment_orders o
        where o.credited_at is not null and not dp_wallet.is_admin(o.user_id)
        group by o.user_id having count(*) > 1) r),
      'plan_mix', coalesce((select jsonb_object_agg(x.plan_code, x.n) from (
        select o.plan_code, count(*) n from dp_wallet.payment_orders o
        where o.credited_at is not null and not dp_wallet.is_admin(o.user_id) group by o.plan_code) x), '{}'::jsonb)),
    'coins', jsonb_build_object(
      'signup_issued', coalesce((select sum(l.promotional) from dp_wallet.ledger l where l.kind = 'signup'
        and not dp_wallet.is_admin(l.user_id)), 0),
      'recharge_purchased_issued', coalesce((select sum(l.purchased) from dp_wallet.ledger l where l.kind = 'recharge'
        and not dp_wallet.is_admin(l.user_id)), 0),
      'recharge_bonus_issued', coalesce((select sum(l.promotional) from dp_wallet.ledger l where l.kind = 'recharge'
        and not dp_wallet.is_admin(l.user_id)), 0),
      'spent_purchased', coalesce(-(select sum(l.purchased) from dp_wallet.ledger l where l.kind = 'purchase'
        and not dp_wallet.is_admin(l.user_id)), 0),
      'spent_promotional', coalesce(-(select sum(l.promotional) from dp_wallet.ledger l where l.kind = 'purchase'
        and not dp_wallet.is_admin(l.user_id)), 0),
      'outstanding_purchased', coalesce((select sum(w.purchased) from dp_wallet.wallets w
        where not dp_wallet.is_admin(w.user_id)), 0),
      'outstanding_promotional', coalesce((select sum(w.promotional) from dp_wallet.wallets w
        where not dp_wallet.is_admin(w.user_id)), 0)),
    'products', coalesce((select jsonb_agg(jsonb_build_object(
        'engine', p.engine, 'test_id', p.test_id, 'active', p.active, 'paid_from', p.paid_from,
        'purchases', (select count(*) from dp_wallet.entitlements e where e.engine = p.engine
          and e.test_id = p.test_id and e.source = 'purchase' and not dp_wallet.is_admin(e.user_id)),
        'grandfathered', (select count(*) from dp_wallet.entitlements e where e.engine = p.engine
          and e.test_id = p.test_id and e.source = 'grandfathered')) order by p.engine, p.test_id)
      from dp_wallet.products p), '[]'::jsonb)
  );
end $$;

-- ---------------------------------------------------------------------------------------------
-- Grants: service_role only. Nothing here is reachable by anon or authenticated.
-- ---------------------------------------------------------------------------------------------
revoke all on all functions in schema dp_wallet from public, anon, authenticated, service_role;
revoke all on function
  public.dp_wallet_claim_signup(uuid),
  public.dp_wallet_register_order(uuid, text, text, integer),
  public.dp_wallet_credit_captured(text, text, integer, text),
  public.dp_wallet_mock_access(uuid, text, uuid, boolean),
  public.dp_wallet_owns_order(uuid, text),
  public.dp_wallet_snapshot(uuid),
  public.dp_wallet_admin_adjust(uuid, uuid, integer, integer, text, text),
  public.dp_wallet_admin_refund_purchase(uuid, uuid, text, uuid, text),
  public.dp_wallet_admin_reverse_recharge(uuid, text, text),
  public.dp_wallet_admin_set_product(uuid, text, uuid, timestamptz, boolean, text),
  public.dp_wallet_admin_summary(uuid)
  from public, anon, authenticated;
grant execute on function
  public.dp_wallet_claim_signup(uuid),
  public.dp_wallet_register_order(uuid, text, text, integer),
  public.dp_wallet_credit_captured(text, text, integer, text),
  public.dp_wallet_mock_access(uuid, text, uuid, boolean),
  public.dp_wallet_owns_order(uuid, text),
  public.dp_wallet_snapshot(uuid),
  public.dp_wallet_admin_adjust(uuid, uuid, integer, integer, text, text),
  public.dp_wallet_admin_refund_purchase(uuid, uuid, text, uuid, text),
  public.dp_wallet_admin_reverse_recharge(uuid, text, text),
  public.dp_wallet_admin_set_product(uuid, text, uuid, timestamptz, boolean, text),
  public.dp_wallet_admin_summary(uuid)
  to service_role;

commit;
