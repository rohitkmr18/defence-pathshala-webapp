# DP Learn live launch

Learn stays off on the live site until the founder sets `NEXT_PUBLIC_LEARN_LIVE=1`. Merging this code changes nothing for learners by itself.

## Modes

| Mode | Switch | Database | Razorpay keys |
| --- | --- | --- | --- |
| off | none | — | — |
| staging | `NEXT_PUBLIC_LEARN_PILOT=1` on a preview, `LEARN_STAGING_URL` = Supabase URL | staging | `LEARN_TEST_*`, `rzp_test_` only |
| live | `NEXT_PUBLIC_LEARN_LIVE=1` | production | `LEARN_LIVE_*`, `rzp_live_` only, never on previews |

Learn's keys are separate from the wallet's `RAZORPAY_*` keys.

## Database (each step needs the founder's yes)

Apply in order on production: `pilot.sql`, `store.sql`, `price-199.sql`, `free-lesson.sql`, `live.sql`. Then load the course rows from staging and the `learn-private` bucket files. `live.sql` adds refund handling (`purchase.refunded_at`) and `dp_learn_ops` for the webhook and reconciliation. Check offline with `live-test.mjs` (PGlite) next to the SQL files.

## Vercel production variables (founder)

- `LEARN_LIVE_KEY_ID`, `LEARN_LIVE_KEY_SECRET`, `LEARN_LIVE_WEBHOOK_SECRET` (Sensitive)
- `LEARN_LIVE_CANARY_USER_ID`: one account that can buy before checkout opens to everyone
- `LEARN_LIVE_CHECKOUT_ENABLED=true`: opens checkout to everyone
- `CRON_SECRET` (Sensitive): protects the daily reconciliation
- `NEXT_PUBLIC_LEARN_LIVE=1`: the launch switch (needs a redeploy)

## Razorpay webhook

Point it at `https://www.defencepathshala.in/api/learn/store?event=razorpay` with the same secret as `LEARN_LIVE_WEBHOOK_SECRET`, for `payment.captured`, `refund.processed` and `payment.refunded`. Any processed refund removes access to that course.

## Daily reconciliation

`vercel.json` runs `GET /api/learn/store` at 03:00 IST. It confirms orders from the last three days whose payment Razorpay captured but whose callback and webhook were both missed. It answers 404 while Learn is off.

## Turning it off

Remove `NEXT_PUBLIC_LEARN_LIVE` and redeploy. Purchases and progress stay in the database.
