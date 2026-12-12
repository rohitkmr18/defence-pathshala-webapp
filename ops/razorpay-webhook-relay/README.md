# Production payment relay and cutover

The permanent callback uses the existing isolated relay project. Razorpay sends only `payment.captured`; the relay verifies the raw signature and forwards the exact body to the fixed registered `www.defencepathshala.in` wallet receiver. The app verifies the same signature again and applies only an exact registered order. The relay has no Razorpay API credentials, app credentials, database credentials, redirect following or alternate upstream. Before the app receiver is ready, eligible callbacks cause a retry response, never a false acknowledgement. Unsigned requests receive 401.

Both sites must have the same production-only webhook signing secret, configured independently as sensitive:
- relay: `DP_RAZORPAY_RELAY_SECRET`
- app: `RAZORPAY_WEBHOOK_SECRET`

Run `node ops/razorpay-webhook-relay/test.mjs` before deploying the relay directory to the existing approved project. Do not point Live events at preview. Keep public checkout disabled until commercial approval and exact-candidate acceptance.

For the approved launch only: app production `DP_WALLET_ENABLED=true`, `DP_WALLET_PRODUCTION_ENABLED=true`, `RAZORPAY_ALLOW_LIVE=true`, `MOCK_PRODUCTION_ENABLED=true`, `DP_SECTIONALS_PRODUCTION=1`, `DP_SECTIONALS_ATTEMPT_UI=1`, and `DP_SECTIONALS_RELEASE_ID=dp-sec-prod-20261211-v4`. Remove any founder-only account setting. Enable `RAZORPAY_LIVE_CHECKOUT_ENABLED=true` only for the reviewed launch deployment, not to test the current free site. Keep NDA Maths drafts, preview QA and additional held sets out of this launch. The DB begins with its wallet master and all packs off.

After the exact founder merge has deployed, before opening orders: verify the live site, guest protection, active production targets and a correctly signed non-capture diagnostic through the permanent webhook; a synthetic diagnostic is not a real payment. Verify checkout pricing in the tested configuration and use the guarded SQL only after explicit approval. Activation records one cutoff for all seven existing full mock products and does not rewrite attempts, balances or prior grants. The 120-set release contains 3,000 verified items. Fees are ₹99/110, ₹299/350, ₹499/600; full mocks 40 coins; sectional 25/10 and 50/15.

Rollback: stop new orders first by disabling only these three packs or the public checkout flag. Keep wallet credit and signed delivery working while any captured payment remains unreconciled. Reconcile provider captures to wallet ledger exactly once; preserve the restore-tested backup, post-cutover attempts and ledger entries. Do not delete payment records, replay a full backup over valid new attempts, or send live callbacks to preview.
