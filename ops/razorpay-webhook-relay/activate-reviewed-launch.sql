-- Defence Pathshala production cutover. Never run as a migration or on preview.
-- Preconditions: exact combined release is serving the registered host, the signed production
-- callback passes a non-credit diagnostic, checkout is armed for that deployment, and the
-- founder has approved the exact catalogue and commercial readiness. Retain restoration path.
-- Only then set dp.launch_authorized in this transaction to the value below.
begin;
-- SET LOCAL dp.launch_authorized = 'founder-reviewed-dp-sec-prod-20261211-v4';
do $launch$
declare release_name constant text := 'dp-sec-prod-20261211-v4';
        unlock_at timestamptz := clock_timestamp();
        n integer;
begin
  if current_setting('dp.launch_authorized',true) is distinct from 'founder-reviewed-dp-sec-prod-20261211-v4' then
    raise exception 'Production cutover not expressly armed';
  end if;
  lock table dp_wallet.settings,dp_wallet.products,dp_wallet.recharge_plans,dp_sectional.release in share row exclusive mode;
  if dp_wallet.is_enabled() or exists(select 1 from dp_wallet.recharge_plans where enabled)
     or exists(select 1 from dp_wallet.products where active)
     or exists(select 1 from dp_sectional.release where state='active')
     or (select count(*) from dp_wallet.products where coin_price=40 and paid_from='2099-01-01T00:00:00+00:00'::timestamptz)<>7
     or (select count(*) from dp_wallet.products)<>7
     or (select count(*) from dp_wallet.recharge_plans)<>3
     or (select count(*) from dp_wallet.recharge_plans p join (values ('STARTER',9900,110),('POPULAR',29900,350),('PRO',49900,600)) v(code,paise,coins) on p.code=v.code and p.amount_paise=v.paise and p.purchased+p.promotional=v.coins)<>3
     or not exists(select 1 from dp_sectional.release r where r.release_id=release_name and r.state='held' and r.source_lock_sha256='31513998c6b05cfe69542421d096516ded3100dc816da8a3a4a77c047506e0ef')
     or (select count(*) from dp_sectional.fixed_set s where s.release_id=release_name)<>120
     or (select count(distinct q.question_id) from dp_sectional.set_question q where q.release_id=release_name)<>3000
     or (select count(*) from dp_sectional.set_passage p where p.release_id=release_name)<>2
     or (select count(*) from dp_wallet.sectional_prices)<>2
     or (select count(*) from dp_wallet.sectional_prices where (question_count,coin_price) in ((25,10),(50,15)))<>2
     or (select count(*) from dp_wallet.payment_orders o join dp_wallet.ledger l on l.user_id=o.user_id and l.reference=o.provider_order_id and l.kind='recharge' and l.purchased=99 and l.promotional=11 where o.plan_code='STARTER' and o.amount_paise=9900 and o.credited_at is not null)<>1
  then raise exception 'Production catalogue, dark-state or reconciled founder-payment evidence changed'; end if;
  update dp_wallet.settings set enabled=true where singleton and signup_bonus_coins=30 and not enabled;
  get diagnostics n=row_count; if n<>1 then raise exception 'Expected one wallet switch';end if;
  update dp_wallet.products set active=true,paid_from=unlock_at where not active and coin_price=40;
  get diagnostics n=row_count; if n<>7 then raise exception 'Expected seven full mock products';end if;
  update dp_sectional.release set state='active' where release_id=release_name and state='held';
  get diagnostics n=row_count; if n<>1 then raise exception 'Expected one sectional release';end if;
  update dp_wallet.recharge_plans set enabled=true where not enabled and code in ('STARTER','POPULAR','PRO');
  get diagnostics n=row_count; if n<>3 then raise exception 'Expected three recharge packs';end if;
end $launch$;
commit;
