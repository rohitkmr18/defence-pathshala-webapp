-- Add the admin-selectable bonus after the base wallet and catalogue SQL. Default stays 50.
-- Existing grants, wallets, claim eligibility and the identity deduplication key stay unchanged.
begin;

alter table dp_wallet.settings add column if not exists signup_bonus_coins integer not null default 50
  check (signup_bonus_coins in (30,50));

create or replace function public.dp_wallet_get_signup_bonus() returns integer
language sql stable security definer set search_path='' as $$
  select signup_bonus_coins from dp_wallet.settings where singleton
$$;

create or replace function public.dp_wallet_admin_set_signup_bonus(p_actor uuid,p_coins integer,p_reason text)
returns text language plpgsql security definer set search_path='' as $$
declare before_coins integer;
begin
  if not dp_wallet.is_admin(p_actor) then return 'forbidden'; end if;
  if p_coins is null or p_coins not in (30,50) or p_reason is null or length(btrim(p_reason)) not between 3 and 500 then
    return 'invalid';
  end if;
  select signup_bonus_coins into strict before_coins from dp_wallet.settings where singleton for update;
  if before_coins=p_coins then return 'unchanged'; end if;
  update dp_wallet.settings set signup_bonus_coins=p_coins where singleton;
  insert into dp_wallet.admin_audit(actor,action,reference,reason,details)
  values(p_actor,'signup_bonus',pg_catalog.gen_random_uuid()::text,btrim(p_reason),
    jsonb_build_object('before',before_coins,'after',p_coins));
  return 'updated';
end $$;

CREATE OR REPLACE FUNCTION public.dp_wallet_claim_signup(p_user uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_email text; v_confirmed timestamptz; v_key text; v_bonus integer;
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
  select signup_bonus_coins into strict v_bonus from dp_wallet.settings where singleton for share;
  insert into dp_wallet.ledger(user_id, kind, reference, purchased, promotional)
    values (p_user, 'signup', 'welcome-v1', 0, v_bonus);
  update dp_wallet.wallets set promotional = promotional + v_bonus where user_id = p_user;
  return 'claimed';
end $function$;

CREATE OR REPLACE FUNCTION public.dp_wallet_snapshot(p_user uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  'signup_bonus_coins', public.dp_wallet_get_signup_bonus(),
  'signup_claimed', exists(select 1 from dp_wallet.signup_claims c where c.user_id = p_user)
) end
$function$;

revoke all on function public.dp_wallet_get_signup_bonus(),public.dp_wallet_admin_set_signup_bonus(uuid,integer,text),
 public.dp_wallet_claim_signup(uuid),public.dp_wallet_snapshot(uuid) from public,anon,authenticated;
grant execute on function public.dp_wallet_get_signup_bonus(),public.dp_wallet_admin_set_signup_bonus(uuid,integer,text),
 public.dp_wallet_claim_signup(uuid),public.dp_wallet_snapshot(uuid) to service_role;

commit;
