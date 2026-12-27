# DP Learn live launch

Learn stays off on the live site until the founder sets `NEXT_PUBLIC_LEARN_LIVE=1`. Merging this code changes nothing for learners by itself.

## Modes

| Mode | Switch | Database | Razorpay keys |
| --- | --- | --- | --- |
| off | none | — | — |
| staging | `NEXT_PUBLIC_LEARN_PILOT=1` on a preview, `LEARN_STAGING_URL` = Supabase URL | staging | `LEARN_TEST_*`, `rzp_test_` only |
| live | Production deployment, `NEXT_PUBLIC_LEARN_LIVE=1`, exact `LEARN_PRODUCTION_URL` match | production | `LEARN_LIVE_*`, `rzp_live_` only, never on previews |

Learn's keys are separate from the wallet's `RAZORPAY_*` keys.

## Database (each step needs the founder's yes)

Apply in order on production: `pilot.sql`, `store.sql`, `price-199.sql`, `free-lesson.sql`, `live.sql`. Then load only the approved curricula and asset files from staging. Apply `chemistry.sql` only after importing that approved curriculum and verifying its trailer object; confirm the Chemistry product mapping as well as Physics and Biology; do not copy accounts, attempts, access grants or purchases. Verify the three SKUs, all approved paths and their first free lessons before switching on. `live.sql` adds a private refund receipt ledger and `dp_learn_ops` for the webhook and reconciliation. Check offline with `live-test.mjs` (PGlite) next to the SQL files.

## Science combo (₹499)

`combo-499.sql` adds the three-course combo and moves prices into `dp_learn.product`. Apply it once, after everything above and with the founder's yes, and **before** deploying the code that offers the combo. The older code keeps working on it. Do not re-run `store.sql`, `price-199.sql` or `live.sql` afterwards: they would put the fixed ₹199 checks back. A refund now ends access when it reaches the amount paid for that order. Check offline with `combo-test.mjs`.

## Vercel production variables (founder)

- `LEARN_LIVE_KEY_ID`, `LEARN_LIVE_KEY_SECRET`, `LEARN_LIVE_WEBHOOK_SECRET` (Sensitive)
- `LEARN_LIVE_CANARY_USER_ID`: one account that can buy before checkout opens to everyone
- `LEARN_LIVE_CHECKOUT_ENABLED=true`: opens checkout to everyone
- `LEARN_PRODUCTION_URL`: exact production Supabase project URL; set this on preview too to prevent accidental production access.
- `CRON_SECRET` (Sensitive): protects the daily reconciliation
- `NEXT_PUBLIC_LEARN_LIVE=1`: the launch switch (needs a redeploy)

## Razorpay webhook

Point it at `https://www.defencepathshala.in/api/learn/store?event=razorpay` with the same secret as `LEARN_LIVE_WEBHOOK_SECRET`, for `payment.captured`, `refund.processed` and `payment.refunded`. A full refund removes the purchase entitlement. Partial refunds preserve access unless processed receipts add up to the full ₹199. Receipts are deduplicated and retained if the refund arrives before capture.

## Daily reconciliation

`vercel.json` runs `GET /api/learn/store` at 03:00 IST. It confirms orders from the last three days whose payment Razorpay captured but whose callback and webhook were both missed. It answers 404 while Learn is off.

## Turning it off

Remove `NEXT_PUBLIC_LEARN_LIVE` and redeploy. Purchases, refund receipts and progress stay in the database. Disable live Learn before rolling back old webhook code; do not remove its refund ledger or replay purchases.
