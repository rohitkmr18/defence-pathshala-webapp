# Learn checkout rehearsal

Staging only. Apply store.sql once after the reviewed catalogue exists. Set each product's trailer to its private bucket object path through an operator connection. The sample endpoint signs only that trailer or the first video for 15 minutes. Free sample URLs can be shared until expiry.

The pilot flag and existing staging URL guard must match. Checkout stays disabled without LEARN_TEST_KEY_ID, LEARN_TEST_KEY_SECRET and LEARN_TEST_WEBHOOK_SECRET. Use a dedicated Razorpay test account and register payment.captured at /api/learn/store?event=razorpay on the preview. Keep wallet credentials separate. The interactive callback can also confirm a captured payment. Both paths use a unique gateway payment ID, order ownership and a single paid timestamp. Access lasts 4320 hours. The price is ₹199 (19900 paise) after price-199.sql. Physics includes both tracks.

Run store-test.mjs next to pilot.sql and store.sql with the same PGlite dependency as test.mjs. Tests are synthetic. Before a live rollout add refund revocation, reconciliation for missed events and stale orders, and production-specific deployment controls. Do not enable live keys in the pilot.

## Free first lesson

Apply free-lesson.sql after store.sql. It adds dp_learn_free, which serves the first lesson of each course (video, revision sheet pages and practice quiz) to anyone, and checks that quiz without saving anything. The course page falls back to the free video alone until it is applied.
