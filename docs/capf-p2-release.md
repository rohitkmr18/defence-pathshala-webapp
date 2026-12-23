# CAPF Paper II evaluation release gates

The archive and PYQs are independent of evaluator rollout. The evaluator page and both APIs fail closed. Leave the evaluator disabled unless the matching environment, provider, and account are ready.

| Gate | Requirements |
| --- | --- |
| Preview | `CAPF_P2_ROLLOUT=staging`, exact staging Supabase URL, distinct configured production URL, approved Gemini key and synthetic test answers. |
| Production canary | `CAPF_P2_ROLLOUT=canary`, exact production Supabase URL, approved Gemini key, and one explicitly configured `CAPF_P2_CANARY_USER_ID` UUID. Use only synthetic learner content. |
| Public | `CAPF_P2_ROLLOUT=public`, exact production Supabase URL and Gemini configuration. Before marking `CAPF_P2_BUDGET_VERIFIED=1` and `CAPF_P2_PRIVACY_VERIFIED=1`, verify the provider project uses approved data terms, document any retention and consent, and verify an actual request budget and a way to shut off provider access. The flags do not create those controls. |

Set `CAPF_P2_STAGING_URL` and `CAPF_P2_PRODUCTION_URL` to the corresponding non-secret Supabase URL values. Never use production secrets or real learner data on a preview. Do not enable Claude fallback for this rollout. Verify the evaluation table, quota reservation function and owner-only history grants using read-only inspection before smoke tests. Do not rerun table-creation SQL on a database where the objects already exist.

On the actual preview and isolated test account, verify typed and photo evaluation, English-only Q2, failed runs and quota handling, recent history, and no access for a separate test account. On production canary, repeat with authorized synthetic submissions and observe provider usage before public enablement. Never enable public access based on a green build alone. Roll back by disabling `CAPF_P2_ROLLOUT`; leave stored records intact.


For the approved free Gemini project, every submission must separately confirm that text and every photo are free of identifying, sensitive and confidential information (including page margins). Users are told Google may use submissions and human reviewers may see them. Common identifying fields and email addresses in typed answers are refused before reserving quota or calling the provider. This is not an automatic guarantee of anonymity; the learner must inspect and redact images before submission. Drafts and age confirmation are scoped to the authenticated learner in the browser. Use synthetic content for release verification; no paid fallback.

Current approved free-tier capacity is 20 provider requests per day across the project, including staging use. One evaluation generally needs two requests; retries or other usage reduce capacity. Keep provider billing disabled, monitor usage and keep the rollout switch available. Public activation still requires the actual account-isolation and provider quota checks.


## Coin pricing
Apply `supabase/pending/monetisation/capf-paper2-price.sql` **after** the wallet and CAPF foundations, first on staging and then on production before activating the evaluator. This additive migration creates only the request receipt column/index and restricted pricing, reserve and completion RPCs; it does not debit anyone or change existing wallet settings, mock prices or stored results. New evaluations cost 10 coins each (PYQ or custom; typed or photo). Admin accounts are exempt under the existing wallet policy. A failed or abandoned evaluation costs zero; result completion and debit are one database transaction, promotional coins first. An existing request receipt returns the original result without a second debit. The daily request limit and provider hard quota still apply; purchasing coins is not a promise of unlimited access. The evaluator fails closed if the pricing RPCs or wallet are unavailable. Run the paid evaluation SQL acceptance and route tests before release.
