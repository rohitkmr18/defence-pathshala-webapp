# Defence Pathshala: Razorpay payments and coin wallet roadmap

Status: proposal for approval, revised 7 Dec 2026 after founder decisions (section 2). No application code has been changed.
Source of commercial decisions: the Notion page "Defence Pathshala, Monetisation & Revenue System" (canonical). This document does not change any approved price, pack or coin rule. It turns them into a build sequence for the code as it exists today.

---

## 1. Repository audit (what is actually here)

Notion section 14 asks for an audit before any implementation. Findings:

| Area | What the repo shows |
|---|---|
| Stack | Next.js 16.4.6, React 19.2.8, Tailwind 4 (`frontend/`), FastAPI (`backend/`, deployed on Railway), Supabase Auth + Postgres. Matches the Notion context. |
| Payments, wallet, entitlements | **None exist.** No Razorpay, wallet, coin or entitlement code anywhere. This is greenfield, so there is no duplicate system to avoid. |
| **Where the mock engine lives** | **Not FastAPI.** The mock engine is Next.js route handlers (`frontend/src/app/api/mock/{tests,sessions,...}`) using a service-role Supabase client (`frontend/src/lib/mock/server.ts`). FastAPI only has `analytics`, `practice` and `admin` routers. Notion says "FastAPI is the sole authority"; for the mock paywall that is not where the gate point is. See decision D1. |
| Mock data model | `mock_tests`, `mock_sessions`, `mock_responses`, `mock_session_results` (`supabase/migrations/20261119185324_mock_engine_foundation.sql`). A partial unique index allows one `IN_PROGRESS` session per user and test, and `POST /api/mock/sessions` already reuses an in-progress session instead of creating a new one. That is exactly the "resume without a second charge" rule, for free. |
| Atomic-RPC pattern | `mock_finalize_session` is `SECURITY INVOKER`, with execute revoked from `public/anon/authenticated` and granted to `service_role` only; learner tables are select-own via RLS. Wallet functions should copy this pattern. |
| Papers served | `cds-gk`, `cds-english`, `capf-p1` (`frontend/src/lib/mock/papers.ts`). AFCAT has its own separate `afcat_*` engine. NDA and UPPCS full mocks from the Notion price list are not in the generic engine. |
| Prod state of mocks | Per `docs/mock-cds-gk/production-rollout.md` (2026-11-21), one test (`CDS-GK-M01-V1`) was loaded to production, gated behind `MOCK_PRODUCTION_ENABLED` and `NEXT_PUBLIC_MOCK_CDS_ENABLED`. Current flag state needs confirming (D3). |
| Environments | Two Supabase projects: staging `pxfstrzceyxnweeaydvz`, production `afhwegrxnvgsqbqadvwr`, with a fail-closed project guard (`frontend/src/lib/mock/project-guard.ts`). Razorpay test keys map to staging, live keys to production. |
| Auth and roles | Email-OTP sign-in. `handle_new_user` trigger creates a `profiles` row; `profiles.role` holds `student`/`admin`. FastAPI `require_admin` reads it. |
| Migration layout | Three places: `database/migrations/` (legacy 001-010), `supabase/migrations/` (timestamped, "exported verbatim from staging"), and `supabase/pending|prelaunch/`. New wallet migrations go in `supabase/migrations/`, applied to staging first. |
| Tests and CI | `backend/tests` (pytest), `frontend/src/__tests__`, several Playwright configs, `.github/workflows/ci.yml`, `scripts/verify.js`. |

### Risks found

1. **Service-role everywhere in the mock routes.** RLS is bypassed, so every wallet query must be scoped by the verified user id, and money writes must live in Postgres functions, not in route code.
2. **FastAPI `get_current_user` accepts the service-role key as a bearer token** (`sub: "service_role"`). If any money endpoint ever lands in FastAPI it must reject that path for user-scoped operations.
3. **Signup-bonus farming.** Email-OTP signup is cheap to repeat (plus-addresses, throwaway inboxes). 50 free coins buys a full mock, so abuse controls are needed from day one (section 5, PR 1).
4. **Existing in-progress sessions** at launch must stay free to resume (they will, by design).
5. **Launch inventory is thin.** Production has very few published mocks. Signup bonus (50) covers CDS-type mocks (40 to 45) but not CAPF Paper I (55). A learner who recharges and finds little to spend on is the biggest "trap" risk, so live payments wait for enough paid mocks (gate G6).
6. **Paid e-books cannot be protected today.** Library pages are public images under `frontend/public/library/<slug>/`, statically generated (`generateStaticParams`), so anyone can fetch them by URL. Paid titles need private storage and authenticated delivery (PR 6).
7. **`mock_test_items.question_id` is globally unique**, so one question can sit in only one mock test, and published tests are immutable. Question-Factory sectional sets cannot be stored as `mock_tests` without changing that, so they need their own set table (PR 7).
8. `frontend/AGENTS.md` warns this Next.js has breaking changes: read `node_modules/next/dist/docs/` before writing route handlers or pages.

---

## 2. Founder decisions, 7 Dec 2026 (these override the Notion page where they differ)

1. **PYQs (Drill and Decode) and daily current affairs are free, with no coins.** Never gated.
2. **No full mock is free, including the existing ones.** Learners who have **already attempted** an existing mock keep access to it (grandfathered); everyone else pays.
3. **Buying a mock is permanent ownership.** An owned mock can be retried and its analysis reviewed at no further charge. *This replaces Notion's "one purchase = one completed attempt".* The entitlement is per user and test, not per attempt.
4. **E-books are a mix of free and paid.**
5. **Purchased items appear in a card on the dashboard**, with Retry, Resume, View analysis or Read actions.
6. **Launch prices for full mocks:** NDA 40, CDS 45, CAPF 50 coins. No UPPCS mock. **CAPF is 50, not Notion's 55**; this is your explicit change, so Notion's price table needs the same edit. AFCAT mocks are paid too, at 40 coins.
7. **"Already attempted" means any session** (in progress, submitted or expired) on that test.
8. **Signup bonus: onboarded users only**, via a one-time controlled backfill plus claim-after-onboarding for new users.
9. **Admin accounts never pay.** Admins unlock and use everything without spending coins, and the interface looks identical to a learner's.
10. **More mocks will keep being added**, and a **Question Factory** will generate **sectional mocks the learner composes themselves** ("cook your own recipe").

### Launch price map

| Mock | Price | Status in repo |
|---|---|---|
| CDS GK, CDS English (each a full mock) | 45 | Live in engine (`cds-gk`, `cds-english`) |
| CAPF Paper I | 50 | Live in engine (`capf-p1`) |
| NDA full mock | 40 | **Not in the generic engine yet**; stays inactive until one is published |
| AFCAT full mocks | 40 | Separate `afcat_*` engine, paid |
| UPPCS | none | Not offered |

I read "CDS 45" as 45 for each CDS paper that is a full mock. Say so if a CDS GK or English paper should be priced differently.

Notion updates needed: section 7 ("sample/free mocks" is no longer free layer; sample *questions* preview instead), section 6 (CAPF full mock 55 becomes 50), sections 6 and 11 (per-attempt entitlement becomes per-mock permanent), and a note on free vs paid e-books. Prices are unchanged. Permanent retries raise the value of each purchase, so watch mock repeat-purchase and recharge behaviour (G5) before adding any new price tier.

---

## 3. Architecture (recommended)

```
Browser: wallet pill, store, checkout (Razorpay Checkout.js), history
   -> Next.js route handlers (thin: verify JWT user, validate input, call RPC)
   -> Postgres SECURITY DEFINER functions (the real authority: balances, prices, idempotency)
   -> Razorpay (orders API out, signed webhooks in)
```

- **Postgres functions are the authority**, not any app server. Each money operation is one atomic function, callable only by `service_role` (the `mock_finalize_session` pattern). Route handlers cannot overdraw or double-credit even if buggy.
- Payments and wallet routes live in Next.js beside `/api/mock/*`: same deploy, same project guard, and the webhook needs the raw request body for signature checks, which route handlers give directly. FastAPI stays out of the money path.
- Tables: exactly the Notion list (`wallets`, `wallet_credit_lots`, `wallet_transactions`, `recharge_plans`, `payment_orders`, `payment_events`, `product_catalog`, `product_prices`, `product_purchases`, `product_entitlements`, `refund_records`, `wallet_admin_audit`). Differences from the Notion sketch:
  - `product_attempts` is **not** a new table for mocks: `mock_sessions` is the attempt. `product_entitlements.session_id` (nullable FK) links the two.
  - Lots are the source of truth; `wallets.purchased_balance/promotional_balance` are maintained caches with CHECK >= 0. A reconciliation query asserts they always equal the sum of open lots.
  - Each ledger debit stores the promo/purchased split it consumed (promo first, oldest lot first).
  - All money in integer paise; coins in integer BIGINT.
  - Ledger and payment events are append-only (triggers block UPDATE/DELETE), corrections are compensating rows.
  - `expires_at` stays NULL; no expiry job exists.
- **Feature flags** follow the existing mock pattern, fail closed: `NEXT_PUBLIC_WALLET_ENABLED` (build-time UI) and `PAYMENTS_ENABLED` (server). With both off, mocks behave exactly as today.
- Admin: `/admin/monetisation` guarded server-side by `profiles.role = 'admin'` (not the client).

### Razorpay flow (two paths, one idempotent credit)

1. Student picks one of the three packs. Server creates a `payment_orders` row, then a Razorpay Order for the server-side `amount_paise`, `receipt` = our order id.
2. Checkout.js opens with that `order_id`.
3. **Fast path:** on success the browser posts `order_id, payment_id, signature` to `/api/v1/payments/verify`. Server checks the HMAC-SHA256 of `order_id|payment_id` with the key secret **and** fetches the payment from Razorpay to confirm status, amount and currency, then calls `wallet_credit_recharge`.
4. **Safety path:** the signed webhook (`X-Razorpay-Signature` over the raw body with the webhook secret) calls the same function. Event ids are stored in `payment_events` with a unique constraint.
5. `wallet_credit_recharge` locks the order row; if already credited it returns the existing result. Otherwise, in one transaction, it credits paid and bonus lots separately, writes ledger rows and marks the order done. Whichever path arrives first wins, the other is a no-op. This also covers UPI-app switches where the browser never returns.
6. Failures never credit. Mismatched amount or currency is logged and held for review.

Verify against current Razorpay docs at integration time: auto-capture must be enabled in the dashboard (otherwise payments stay "authorized" and are auto-refunded), webhook events subscribed (`payment.captured`, `order.paid`, `payment.failed`, refund events), and the exact header and event-id names.

### Mock purchase and attempt flow

`wallet_purchase(user, sku, idempotency_key)`: lock wallet, read active fixed price, return "already owned" if an entitlement exists (never charge twice), check balance (return price, balance, shortfall if short), debit promo then purchased, write ledger + purchase + a **permanent entitlement for that user and test**, all in one transaction.
`start_mock_attempt`: if an `IN_PROGRESS` session exists, return it. Otherwise require an entitlement for that test and create a new session. Retries after `SUBMITTED` or `EXPIRED` are allowed as often as the learner likes, because the engine's only uniqueness rule is one *in-progress* session per user and test. A failure after debit still leaves the entitlement, never a lost coin.
Retry analytics (comparing attempts, "latest vs best") need a check in `frontend/src/lib/mock/analysis.ts` and the debrief, which were written with single attempts in mind.

**Admin access:** the check is the server-side role, `profiles.role = 'admin'`, never an email address in code (roles are protected by the existing `002_secure_profile_roles` migration). I will confirm that `rohitcool423@gmail.com` has that role in each environment rather than assume it. For an admin, `wallet_purchase` and `start_mock_attempt` succeed without moving coins: they write an entitlement with `source = ADMIN_COMPLIMENTARY`, no ledger debit, no purchase revenue. The UI is deliberately identical: same prices, same confirm sheet, same dashboard card, same wallet. Analytics exclude complimentary entitlements so they never look like sales. Because an admin never sees a real deduction or Razorpay checkout, **test the paid flow with a separate non-admin test account** in Razorpay test mode.

**Grandfathering:** a one-time migration creates entitlements with `source = GRANDFATHERED` and zero coins for every user who already has any session on a given published test. No ledger entry is written and it is not counted as revenue. In-progress sessions keep resuming regardless.

**Catalogue-driven mocks:** each published `mock_tests` row maps to a `product_catalog` row (inactive until priced). The admin catalogue screen sets the price tier from the fixed Notion price list, so adding a new mock needs no code deploy.

---

## 4. "Premium, not a monetisation trap": design rules

These are acceptance criteria for PR 4, not afterthoughts.

- **Nothing in the free layer moves behind a paywall.** Drill, Decode and daily current affairs stay free, free e-books stay free, and results, answer keys and analysis are part of the paid mock and never sold separately. Full mocks have no free attempt, so the free taste is **sample questions** (the existing `/mock-tests/cds/sample-questions` page) plus the 50-coin signup bonus.
- **Price is plain, early and complete.** Each mock card shows one state: `45 coins`, `Owned: start a new attempt`, `Resume (no charge)`, or `View analysis`. Owned means owned for good, and the card says so. A "What you get" list (scoring with negative marking, answer key, explanations, attempt history) sits beside the price.
- **One confirm sheet, no surprises.** Price, current balance, balance after. If short: the shortfall and the smallest pack that covers it (not the biggest), then returns to the same mock after payment. No deduction ever happens without this sheet.
- **Wallet is quiet.** A small balance pill in the top bar and an item in the account menu. Wallet page: big combined balance, purchased/promotional breakdown, recharge, history, purchased library. No banners, no popups on page load, no recharge nags.
- **Honest recharge page.** Three packs, ₹299 marked "Popular" (as agreed), amount paid / purchased / bonus shown separately, effective rate shown (about ₹0.90, ₹0.85 and ₹0.83 per coin). No countdown timers, no fake scarcity, no loss framing, no pre-ticked extras.
- **Trust, stated once and visibly:** coins never expire, no cash redemption, no transfer, refund and failed-payment handling in plain words, secured by Razorpay (UPI, cards, netbanking), grievance contact. Terms are linked before pay, not after.
- **Same visual system as the premium shell:** ink and brass for the wallet card, white field cards for the store, mobile-first (most aspirants pay by UPI on a phone).
- **Soft launch:** staged rollout behind flags, a small cohort first, with a visible "feedback" link on the wallet page.

---

## 5. Roadmap

Sizing is relative (S / M / L), not a calendar promise. PR numbering follows Notion section 14.

### Track A: gates and decisions (non-code, run in parallel from day one)

| Gate | Owner | Blocks |
|---|---|---|
| G1 Payments counsel: closed-loop wallet structure | Founder | Live mode |
| G2 Consumer-law review and published terms (coin terms, refunds, grievance, privacy) | Founder + counsel | Live mode; also Razorpay activation needs these pages |
| G3 CA: entity, GST, invoicing, accounting for unspent coins | Founder + CA | Live mode |
| G4 Serving-officer conduct clarification (Notion 9) | Founder | Live mode, and a live Razorpay account tied to a business and bank account |
| G5 Unit economics check with real Razorpay fees | Founder + me (analytics in PR 4) | Pack/price final |
| G6 Enough paid mocks published to make a recharge worthwhile | Content | Live mode |

**Everything up to and including PR 4 runs on Razorpay test mode and the staging project, so none of the build waits on G1 to G4. Live keys wait for all of them.**

### PR 0: this audit and plan. Done (this document), pending your approval.

### PR 1: Wallet foundation (M)
- Migrations: `wallets`, `wallet_credit_lots`, `wallet_transactions` (append-only), `wallet_admin_audit`, RLS select-own, no write grants, `service_role`-only functions.
- Functions: `wallet_ensure`, `wallet_claim_signup_bonus` (unique per user, idempotent), `wallet_debit` (promo first, split recorded, row-locked, never negative), `wallet_admin_adjust` (reason, actor, reference, audit row).
- Signup bonus: claimed after onboarding completes, one per account, plus controlled one-time backfill for eligible existing users (D5). Abuse controls: normalised-email uniqueness, rate limits, an admin review queue for flagged accounts. Never silent bans or deductions.
- Read-only `GET /api/v1/wallet`, `/transactions`.
- Tests: concurrency (parallel debits cannot overdraw), double-claim, split correctness, append-only enforcement, no expiry job present, RLS cross-user denial.
- Ships dark (flags off). No Razorpay yet.

### PR 2: Recharge and Razorpay (M to L)
**This is where I ask you for the Razorpay integration prompt.** Before starting I need:
- The Razorpay-provided integration prompt (I will treat it as reference and adapt it to the rules above; generic samples often credit on the browser callback, which Notion forbids).
- Test-mode Key ID (public) and Key Secret + Webhook Secret. **Secrets never go in chat or in git.** They go in Vercel env vars (server-only `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`; only `NEXT_PUBLIC_RAZORPAY_KEY_ID` is public). In this cloud session I can request them through the secure credential form instead.
- A webhook URL registered in the Razorpay dashboard for the staging deployment, and `api.razorpay.com` / `checkout.razorpay.com` allowed for testing from this environment.

Scope: `recharge_plans` seeded with the three Notion packs, `payment_orders`, `payment_events`, `refund_records`; create-order, verify, webhook, `wallet_credit_recharge`; reversal and duplicate-payment handling; failed-payment handling; nightly gateway reconciliation script.
Tests: replayed webhook credits once, forged signature rejected, amount mismatch held, failed payment credits nothing, verify-then-webhook and webhook-then-verify both credit exactly once, browser-closed-after-payment still credits via webhook.
Real test payments in Razorpay test mode against staging.

### PR 3: Catalogue and mock unlocks (M)
- `product_catalog`, versioned `product_prices`, `product_purchases`, `product_entitlements`. Seed the Phase 1 mock SKUs inactive; activate per mock only when mapped (D2).
- `wallet_purchase` and `start_mock_attempt` (section 3), wired into `POST /api/mock/sessions`. Technical-failure restoration path and `refund_records` usage.
- **AFCAT:** the same entitlement check goes into the `/api/afcat/sessions` routes (separate `afcat_*` tables), plus grandfathering for existing AFCAT attempters.
- Admin complimentary path (section 3).
- Grandfathering migration for existing attempters, and the mock-to-product mapping that lets new mocks be added from the admin screen.
- Existing mocks become paid at the same moment as live payments, never before.
- Prices read only from the server; the client never sends a price.
- Tests: unowned mock refused, owned mock retries free and unlimited, resume is free, second purchase of an owned mock is refused without charge, concurrent buys cannot overdraw, failed start loses no coins, grandfathered users keep access, new users are blocked, admin unlocks free with no ledger or revenue row, a non-admin cannot reach the admin path, in-progress sessions at launch still resume.

### PR 4: Student and admin experience (L)
- **Dashboard "My purchases" card** (Command Centre): owned mocks and e-books with Resume, Retry, View analysis, Read, plus a full "Purchased library" page. Shows nothing pushy when empty.
- Wallet UI (balance pill, wallet page, recharge, history, spending history), mock card states and confirm sheet, receipts, mobile QA, Playwright coverage for the full flow.
- `/admin/monetisation`: collections, paying users, repeat rate, pack mix, coins issued vs consumed, outstanding purchased vs promotional balances, refunds/failures, reconciliation view. AI evaluation cost tracking arrives with that product.
- Public pages: coin terms, refund policy, grievance, pricing (finalised after G2).

### PR 5: Launch hardening (S to M)
- Launch checklist from Notion section 15 run end to end on staging; load and idempotency drills; rollback runbook (flags off, no data loss); alerts for webhook failures and reconciliation drift.
- Staged production rollout: flags on for admins, then a small cohort, then everyone. Live Razorpay keys only after G1 to G4 and G6.

### PR 6: Free and paid e-books (M)
- Add `access: free | paid` and a price to each library book; free ones stay as they are.
- Paid books move to a **private Supabase Storage bucket**, served page by page through an authenticated route that checks the entitlement (short-lived signed URLs). They must not stay in `frontend/public/library`, and paid pages should not be statically generated or indexed. Keep a public preview (cover, description, sample pages) for SEO and trust.
- Purchase reuses PR 3's path; ownership is permanent and shows on the dashboard card. Free books can be "saved" to the library without any coins.
- Sizing depends on how many paid titles exist; the existing `scripts/library/convert_book.py` flow needs a "private" output option.

### PR 7: Question Factory sectional sets (L, after the factory exists)
- Fixed SKUs by question count (10 / 18 / 32 coins for 25 / 50 / 100 questions), as in Notion. The learner picks exam, subject, topics and count; the server assembles the mix and rejects configurations with too few eligible questions.
- The set is **frozen at purchase** (stored question ids in a new set table, not `mock_tests`) so retry and analysis show the same questions. Owning a set allows free retries. A new recipe is a new purchase.
- Needs: which question-bank source the factory draws from, exclusion of questions already used in paid mocks (if you want that), and a price decision on whether a retry of a *regenerated* set is free (recommended: no).
- Reuses the wallet, purchase and entitlement path unchanged.

### Later phases (each only when its product exists and passes QA)
CAPF Paper II evaluation (with AI cost per evaluation tracked and clearly labelled AI feedback), SSB modules and journey bundle, future catalogue items. All reuse the PR 3 purchase and entitlement path.

---

## 6. Decisions needed from you

| # | Decision | Status |
|---|---|---|
| D1 | Money logic in Postgres functions + Next route handlers, not FastAPI | **Decided** (founder delegated; adopted as recommended) |
| D2 | AFCAT full mocks | **Decided:** 40 coins each |
| D3 | Production mock flags | **Decided:** existing mocks stay as they are until the announced switch; they turn paid only together with live payments (PR 5). Flags and the first check of their current state are confirmed during PR 3. |
| D4 | Go-live timing | **Recommended order, no calendar date:** (1) build PR 1 to PR 4 in test mode on staging; (2) clear gates G1 to G4 and G6 in parallel; (3) PR 5 rehearsal on staging, then admin-only on production; (4) small cohort; (5) everyone, with advance notice that mocks become paid. Live Razorpay keys are added only at step 3, after the gates. |
| D5 | Confirm `rohitcool423@gmail.com` has `role = admin` in staging and production | I will check during PR 3 |
| Settled | Any session counts as attempted; AFCAT paid at 40; Question Factory sets: owned set retries free, regenerated set costs again; signup bonus for onboarded users only; CAPF 50; no UPPCS; CDS 45; NDA 40; admins pay nothing | Decided |

---

## 7. Not legal or tax advice

Section 5 gates mirror the open compliance gates in the Notion brief. This plan assumes the closed-loop, no-transfer, no-cash-redemption design stays unchanged; any change to that needs fresh review. Refund-after-spend rules (for example refunding a recharge whose coins are partly used) are a policy decision for counsel, so PR 2 builds the mechanism but not the policy.
