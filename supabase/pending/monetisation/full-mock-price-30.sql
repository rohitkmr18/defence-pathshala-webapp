-- Full mocks cost 30 coins instead of 40, so the 30-coin welcome bonus covers one full mock.
-- Apply in one transaction right after the app change that shows 30 coins is deployed
-- (FULL_MOCK_COINS in frontend/src/lib/mock/paid-mock-intent.ts), so the text and the charge match.
-- Affects future unlocks only: entitlements, wallet balances and ledger rows are not touched.
alter table dp_wallet.products drop constraint products_coin_price_check;
update dp_wallet.products set coin_price = 30 where coin_price = 40;
alter table dp_wallet.products alter column coin_price set default 30;
alter table dp_wallet.products add constraint products_coin_price_check check (coin_price = 30);
