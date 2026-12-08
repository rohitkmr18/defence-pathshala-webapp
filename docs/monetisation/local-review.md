# Defence Pathshala monetisation: first review milestone

This is a **local, synthetic-data review** of the wallet and one 40-coin CDS GK mock. It uses the candidate PostgreSQL logic in an in-memory PGlite database, not a simulated balance in the browser. It is not the production Next.js integration or a Razorpay test-account checkout. No staging credentials are needed; there are no outgoing payment requests.

```sh
npm ci --prefix frontend
node --test scripts/monetisation/wallet.test.mjs
node scripts/monetisation/review-server.mjs
```

Open `http://127.0.0.1:4580/`. Each server restart clears all demo data. Verify:

1. Claim 50 welcome coins once. The mock unlocks for 40; purchases are permanent and retries must not deduct again.
2. Choose the ₹99 pack. Simulate failed payment and bad signature. Neither changes the wallet.
3. Verify captured payment, then replay its webhook. The same order is credited once. Paid and promotional coins stay separate.
4. Verify that the earlier attempt on a different mock retains access without a debit. A later attempt on an unrelated mock does not qualify.

The review uses the recharge totals in the canonical Notion brief (110 / 350 / 600), stored as disabled configuration in the SQL candidate. An earlier discussion lists different totals for the ₹299 and ₹499 packs. Reconcile that before showing real prices to users.

All full mocks cost 40 coins regardless of exam or subject. Paid sectional tiers are 25 questions for 10 coins and 50 for 15; there is no 100-question paid tier. Sectional checkout is not built here and this pricing does not change free PYQ practice.

## Deliberately out of scope for this milestone

- Integration with the real authenticated Next.js wallet screens and mock start route, Razorpay test-account order creation and payment retrieval, refund/reversal reconciliation, and end-to-end hosted validation.
- Any hosted activation. The SQL lives in `supabase/pending/monetisation/` and its settings/pack defaults are disabled. An administrator exemption is implemented in the candidate against the database role, but **must not be exposed on a hosted app before role integrity and the R1A foundation are verified**.
- No test or live Razorpay credentials, real payments, database changes, or Vercel previews. Do not merge this review as a release.
