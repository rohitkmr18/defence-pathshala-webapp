# Monetisation production rollout plan (DRAFT, needs approval per step)

Production Supabase is `afhwegrxnvgsqbqadvwr`. This document records the proposed sequence.
Staging (`pxfstrzceyxnweeaydvz`) has R1A.1, `wallet.sql` and `wallet-catalogue-and-recovery.sql` applied.
Every step below needs the founder's explicit go-ahead before it runs.

## Gates that must be closed first (not code)
1. Payments/RBI counsel and consumer-law review of the coin model, refunds and T&Cs.
2. CA/GST sign-off on invoicing and the recharge plans (₹99→110, ₹299→350, ₹499→600).
3. Founder's BSF service-conduct clearance.
4. Live Razorpay account and keys (KYC done), stored only in Vercel env, never in git or chat.
5. Record Razorpay Test Mode webhook, failure, duplicate-processing and manual recovery evidence on staging.
6. Confirm that any previously exposed Test Mode credential was rotated and that the active staging secrets are stored securely.
7. Paid mock inventory decided (which mocks, 40 coins each).

## Steps

### P0. Pre-flight (read-only)
- Confirm the production backup and successful restore to an independent test database. Record which recovery options are available on the Supabase plan. The staging-only decision to skip the password does not establish this production backup evidence.
- Run the R1A.1 baseline queries on production: profiles columns, role default/check, 2 policies, trigger and function ACLs, role counts, admin identity.
- Confirm exactly the expected admin(s). Stop if anything differs from staging.
- Confirm migration hashes match the repo (R1A.1 sha256 `a0c6ec99…9983`; `wallet.sql` hash recorded at review).

### P1. Apply R1A.1 to production
- Single atomic migration via a transactional runner, as `postgres`.
- Verify: anon no rights, authenticated SELECT only, role counts unchanged, guard trigger enabled.
- Smoke: a learner signs in, reads profile, completes onboarding; admin still works.
- Rollback: the migration aborts atomically on mismatch; a post-apply regression is reverted by restoring the previous grants (script prepared before P1).

### P2. Apply `wallet.sql` and `wallet-catalogue-and-recovery.sql` to production (ships disabled)

If the selectable welcome bonus is included in the approved release, apply `wallet-welcome-bonus.sql` after the wallet and catalogue migrations while production is still disabled. The setting defaults to 50; only an administrator can select 30, with an audit reason. This affects future eligible claims only, not balances or grants already issued.
- Verify: `enabled=false`, 0 enabled plans, 10/10 RLS, 13 functions callable by `service_role` only.
- No user-visible change: `DP_WALLET_ENABLED` stays unset in production.

### P3. Deploy the app with the wallet code, flag off
- The founder reviews and merges [PR #270](https://github.com/rohitkmr18/defence-pathshala-webapp/pull/270) only after the release gates are met.
- Keep `DP_WALLET_ENABLED`, `DP_WALLET_PRODUCTION_ENABLED` and `RAZORPAY_ALLOW_LIVE` off. Keep the database wallet switch and every recharge plan disabled. Store approved production credentials only in the production environment.
- Confirm wallet routes and the Monetisation entry are unavailable and the existing free paths continue to work. The disabled webhook route cannot verify a live checkout at this stage.

### P4. Prepare the live webhook and restricted pilot
- Prepare the live webhook for `https://<prod-domain>/api/wallet/webhook` with the same live webhook secret on Razorpay and Vercel. Subscribe to `payment.captured`. The receiver acknowledges other events, including `order.paid`, as ignored and credits only verified captured INR payments.
- Identify the expected admin and a separate authorised learner for the debit test. Confirm how both will reach the rollout before opening a pack. The current plan and product switches are global. A restricted pilot needs verified access controls before a pack is enabled. If those controls are unavailable, hold the pilot for a separate public-release decision.
- Keep all packs disabled throughout preparation. No real payment is part of P3 or P4.

### P5. Enable and verify the approved pilot
1. After approval, enable the production app and database wallet switches with all packs still off. When authorised to use live Razorpay, enable `RAZORPAY_ALLOW_LIVE` on production only. Verify the exact project and deployment before registering or validating the live webhook.
2. After verifying pilot access controls, activate the approved mock and enable only the smallest pack. Use a controlled, authorised non-admin purchase to check that a captured payment credits one ledger entry even when browser confirmation is skipped. Verify the balance and the mock debit. Check separately that the admin can open Monetisation and bypass the learner debit. Use the approved finance and ledger procedure if the controlled charge must be refunded.
3. If anything differs, pause new orders and reconcile existing captures using the rollback procedure below.

### P6. Small cohort
- Expand to the approved cohort only once its access controls are verified. Watch failed or uncredited orders, support tickets and provider captures against ledger totals.
- Daily reconciliation: captured Razorpay payments vs `payment_orders` credited.

### P7. General availability
- Enable all three plans and the full paid mock catalogue.
- Announce pricing, refund policy and the grandfathering rule (sessions started before a product goes paid stay free).

## Stop conditions at any step
For a ledger mismatch, duplicate credit, unresolved webhook failure or reopened approval, stop new recharge orders by disabling all packs. Keep the app, database credit path and verified webhook available when safe so payments already in flight can settle. Record the cutoff and reconcile provider captures against orders, one recharge ledger entry per successful order, and wallet balances. Use the audited recovery action for verified captures that missed credit, or follow the approved refund and ledger procedure.

If an emergency requires disabling either wallet switch immediately, preserve an explicit list of in-flight orders and reconcile or refund them before resuming sales. The app switch can make the webhook return 404. The database switch can produce HTTP 200 with `disabled`, and the endpoint also returns 200 for ignored or mismatched events. Verify ledger records and provider state before treating any payment as credited.

## Staging evidence and remaining checks
- On the stable staging webhook, a Razorpay Test Mode capture credited 110 coins in one ledger entry with browser confirmation suppressed. A failed test order credited zero. Applying the same captured payment twice at the database layer returned `already_credited` each time. This did not resend a previously acknowledged webhook from Razorpay. The learner redeemed 40 coins on CDS GK and retained 70.
- A rolled-back staging test with a synthetic order verified that manual reconciliation created one audit entry and the retry created none. The existing staging admin still needs to verify the navigation and page with their own sign-in on the protected preview.
- Keep the three protected-review papers read-only until there is separate approval for safe activation. No sectionals are part of this rollout.
