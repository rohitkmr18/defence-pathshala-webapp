-- Monthly Current Affairs capsules as a coin-gated wallet product (engine 'capsule').
-- November 2026 capsule: 20 coins, pages 6 onwards. Apply AFTER wallet.sql and full-mock-price-30.sql,
-- and BEFORE (or with) the app release that serves /api/monthly-capsule/*. Until this row exists the app
-- fails closed: the locked pages are never served and the reader shows "unlock opening soon".
-- Affects only the new product: mock/AFCAT prices, entitlements, balances and ledger rows are untouched.
-- Rollback: delete from dp_wallet.entitlements/products where engine = 'capsule', then restore the two checks.
begin;

alter table dp_wallet.products drop constraint products_engine_check;
alter table dp_wallet.products add constraint products_engine_check check (engine in ('mock', 'afcat', 'capsule'));

alter table dp_wallet.products drop constraint products_coin_price_check;
alter table dp_wallet.products add constraint products_coin_price_check
  check ((engine = 'capsule' and coin_price = 20) or (engine in ('mock', 'afcat') and coin_price = 30));

-- test_id is the capsule's productId in frontend/src/lib/monthly-capsules.ts. had_session() returns false for
-- engine 'capsule', so there is no grandfathering: everyone pays 20 coins once (admins are exempt).
insert into dp_wallet.products(engine, test_id, coin_price, paid_from, active)
values ('capsule', '42a16887-c9b5-4906-8cd5-9f1c6aa7af5a', 20, now(), true)
on conflict (engine, test_id) do nothing;

commit;
