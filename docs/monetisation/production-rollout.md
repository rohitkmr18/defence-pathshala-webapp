# Monetisation production rollout plan (DRAFT, needs approval per step)

Production Supabase: `afhwegrxnvgsqbqadvwr`. Nothing here has been run.
Staging (`pxfstrzceyxnweeaydvz`) already has R1A.1 and `wallet.sql` applied and tested.
Every step below needs the founder's explicit go-ahead before it runs.

## Gates that must be closed first (not code)
1. Payments/RBI counsel and consumer-law review of the coin model, refunds and T&Cs.
2. CA/GST sign-off on invoicing and the recharge plans (₹99→110, ₹299→350, ₹499→600).
3. Founder's BSF service-conduct clearance.
4. Live Razorpay account and keys (KYC done), stored only in Vercel env, never in git or chat.
5. Razorpay **webhook proven end to end** on a stable HTTPS URL (test mode first). Until then the reconcile admin action is the only safety net.
6. Test-mode Razorpay key regenerated (the old secret was pasted in chat).
7. Paid mock inventory decided (which mocks, 40 coins each).

## Steps

### P0. Pre-flight (read-only)
- Production backup/PITR confirmed.
- Run the R1A.1 baseline queries on production: profiles columns, role default/check, 2 policies, trigger and function ACLs, role counts, admin identity.
- Confirm exactly the expected admin(s). Stop if anything differs from staging.
- Confirm migration hashes match the repo (R1A.1 sha256 `a0c6ec99…9983`; `wallet.sql` hash recorded at review).

### P1. Apply R1A.1 to production
- Single atomic migration via a transactional runner, as `postgres`.
- Verify: anon no rights, authenticated SELECT only, role counts unchanged, guard trigger enabled.
- Smoke: a learner signs in, reads profile, completes onboarding; admin still works.
- Rollback: the migration aborts atomically on mismatch; a post-apply regression is reverted by restoring the previous grants (script prepared before P1).

### P2. Apply `wallet.sql` and `wallet-catalogue-and-recovery.sql` to production (ships disabled)
- Verify: `enabled=false`, 0 enabled plans, 10/10 RLS, 13 functions callable by `service_role` only.
- No user-visible change: `DP_WALLET_ENABLED` stays unset in production.

### P3. Deploy the app with the wallet code, flag off
- Merge the branch only after your approval and PR review (no PR has been opened).
- Production env: `DP_WALLET_ENABLED=false`, live Razorpay key id/secret, webhook secret, service-role key set in Vercel only.
- Check: `/dashboard/wallet` and mock routes behave exactly as today; free content unaffected.

### P4. Razorpay live webhook
- Register `https://<prod-domain>/api/wallet/webhook` for `payment.captured` (and `order.paid`), with the live webhook secret.
- Prove delivery with one real ₹ payment from the founder account, then refund it manually and record the result.

### P5. Admin-only enablement
- Enable one plan, set one mock product active, flip the wallet on.
- Founder buys the smallest plan and unlocks one mock. Check ledger = balance, webhook credit and callback credit both idempotent, admin never charged.
- Rollback: set `enabled=false` in `dp_wallet.settings` (no data loss; ledger is append-only).

### P6. Small cohort
- Allow-list ~20 trusted learners. Watch 48h: failed/uncredited orders, reconcile queue, support tickets, Razorpay dashboard vs ledger totals.
- Daily reconciliation: captured Razorpay payments vs `payment_orders` credited.

### P7. General availability
- Enable all three plans and the full paid mock catalogue.
- Announce pricing, refund policy and the grandfathering rule (sessions started before a product goes paid stay free).

## Stop conditions at any step
Any ledger/balance mismatch, any duplicate credit, any webhook failure rate above zero, or any legal/finance gate reopening: set the wallet to disabled and investigate before continuing.

## Known gaps to close before P5
- On staging, apply the follow-up SQL and verify that one successful manual recovery writes one `admin_audit` row and that retrying leaves it unchanged.
- `test-r1a1-profile-authorization.cjs` and `test-seo-http.cjs` were not green in the full cloud run; confirm whether they also fail on the base commit.
