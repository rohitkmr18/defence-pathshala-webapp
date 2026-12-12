-- Defence Pathshala production cutover. Never run as a migration or on preview.
-- Preconditions: exact combined release is serving the registered host, the signed production
-- callback passes a non-credit diagnostic, checkout and DP_NDA_MATHS_PRODUCTION are armed for that deployment, and the
-- founder has approved the exact catalogue and commercial readiness. Retain restoration path.
-- Only then set dp.launch_authorized in this transaction to the value below.
begin;
-- SET LOCAL dp.launch_authorized = 'founder-reviewed-dp-sec-prod-20261211-v4-plus-two-nda-maths';
do $launch$
declare release_name constant text := 'dp-sec-prod-20261211-v4';
        unlock_at timestamptz := clock_timestamp();
        n integer;
        expected record;
        mock_uid uuid;
        actual_seal text;
        total integer;
begin
  if current_setting('dp.launch_authorized',true) is distinct from 'founder-reviewed-dp-sec-prod-20261211-v4-plus-two-nda-maths' then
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
  -- Preserve both approved content bodies. Publish only the exact two previously hidden drafts,
  -- as paid offers in the same transaction that opens the wallet. Never publish NDA GAT here.
  for expected in
    select * from (values
      ('NDA-MATH-M01-V1','17de353936d8bda688d328d4961c891c39f7eb8f3c1c97b60f218914e34a20ce'),
      ('NDA-MATH-M02-V1','cb6b37f97b5dca4da53b4858eb16804533d89e6bf476f881fd0be87a8528a165')
    ) as keys(code,body_sha256)
  loop
    select t.id into strict mock_uid from public.mock_tests t
    where t.code=expected.code and t.status='DRAFT' and t.paper_id='nda-maths'
      and t.duration_seconds=9000 and t.expected_questions=120 and t.max_marks=300
      and t.correct_points=15 and t.wrong_points=5 and t.points_divisor=6 and t.release_version=1
    for update;
    perform 1 from public.mock_test_items i
      join public.mock_questions m on m.id=i.question_id
      where i.test_id=mock_uid for share of i,m;
    select count(*),encode(sha256(convert_to(jsonb_agg(jsonb_build_array(
      i.position,m.external_id,m.stem,m.options,m.correct_option,m.explanation,m.content_version
    ) order by i.position)::text,'UTF8')),'hex')
    into total, actual_seal from public.mock_test_items i
      join public.mock_questions m on m.id=i.question_id
    where i.test_id=mock_uid and i.question_content_version=m.content_version
      and m.editorial_status='APPROVED' and m.paper_id='nda-maths'
      and i.position between 1 and 120 and m.correct_option in ('A','B','C','D')
      and coalesce(m.stem->'bilingual'->>'en','')<>'' and coalesce(m.stem->'bilingual'->>'hi','')<>'';
    if total<>120 or actual_seal is distinct from expected.body_sha256 then
      raise exception 'NDA Maths publication seal changed: %',expected.code;
    end if;
    update public.mock_tests set status='PUBLISHED' where id=mock_uid and status='DRAFT';
    get diagnostics n=row_count; if n<>1 then raise exception 'Expected one hidden NDA Maths draft';end if;
    insert into dp_wallet.products (engine,test_id,coin_price,paid_from,active)
      values ('mock',mock_uid,40,unlock_at,false);
  end loop;
  update dp_wallet.settings set enabled=true where singleton and signup_bonus_coins=30 and not enabled;
  get diagnostics n=row_count; if n<>1 then raise exception 'Expected one wallet switch';end if;
  update dp_wallet.products set active=true,paid_from=unlock_at where not active and coin_price=40;
  get diagnostics n=row_count; if n<>9 then raise exception 'Expected nine full mock products';end if;
  update dp_sectional.release set state='active' where release_id=release_name and state='held';
  get diagnostics n=row_count; if n<>1 then raise exception 'Expected one sectional release';end if;
  update dp_wallet.recharge_plans set enabled=true where not enabled and code in ('STARTER','POPULAR','PRO');
  get diagnostics n=row_count; if n<>3 then raise exception 'Expected three recharge packs';end if;
end $launch$;
commit;
