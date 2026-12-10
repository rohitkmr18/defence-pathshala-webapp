# Monetisation wallet — runbook

Money logic lives in atomic Postgres functions (`supabase/pending/monetisation/wallet.sql`) called only
by Next.js route handlers with the service role. The feature ships **disabled** at every layer.

## Apply order (staging first, then production; each needs explicit founder approval)
1. `supabase/pending/20261207171109_r1a1_profile_role_hardening.sql` (admin authorisation prerequisite).
2. `supabase/pending/monetisation/wallet.sql` (creates `dp_wallet.settings.enabled=false`; recharge plans inactive).
3. `supabase/pending/monetisation/wallet-catalogue-and-recovery.sql` (catalogue pricing and atomic admin recovery audit). Apply only this follow-up if the wallet SQL is already installed.

## Environment variables (Vercel only, never git)
| Variable | Purpose |
|---|---|
| `DP_WALLET_ENABLED=true` | Turns the wallet UI, routes and mock gate on. Anything else is off. |
| `DP_WALLET_PRODUCTION_ENABLED=true` | Also required on the production Supabase project. Never honoured on Vercel previews. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Gateway credentials. Use `rzp_test_` keys until legal/CA gates clear. |
| `RAZORPAY_ALLOW_LIVE=true` | Required for any `rzp_live_` key. |

## Enable procedure
1. Apply SQL. 2. Set env vars. 3. In `/admin/monetisation` review plans and products, activate plans, set `paid_from` on mocks.
4. Set `dp_wallet.settings.enabled=true` (service role) only after rehearsal.
Rollback: `enabled=false` (instant; balances and ownership preserved) and unset `DP_WALLET_ENABLED`.

## Guarantees (covered by tests)
- Credits only via server-verified checkout callback or signed webhook, through one idempotent function.
- Sessions started before a product turns paid are grandfathered; admins never pay; PYQs and current affairs stay free.
- Promotional coins are spent first; no negative balances; ledger append-only; admin actions audited with a reason.

## Tests
`DP_REQUIRE_PG=1 node --test scripts/monetisation/wallet-pg.test.mjs scripts/monetisation/wallet-lib.test.cjs`
