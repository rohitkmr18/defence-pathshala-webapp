# Paid-mock funnel audit

Run `cohort.sql` using an authorised read-only SQL operator on the target
environment. It runs in a read-only transaction with a timeout, returns only
aggregate exam/source cells of at least 5 learner/exam pairs, and rolls back.
Do not paste results with identifiers into analytics tools. The default cohort
is the last fully matured seven-day window (14 to 7 days ago, UTC timestamps).
Each learner/exam is attributed once, to their earliest completion in that
window, and gets seven days after their completion to convert.

- **Drill result:** a persisted, completed instant/attempt practice session.
  This is a proxy for a result shown, not proof the learner viewed the screen.
  Full PYQ papers are excluded. Guest-only sessions are unavailable unless
  claimed/persisted. Exam is the one saved in the drill filters; missing or
  multi-exam filters remain unattributed. The allowlisted saved practice origin
  groups the homepage, PYQ archives and paper links, Decode, Drill, and the CDS History search pilot; other or blank
  origins are unknown. This is entry context, not acquisition/channel or
  proof that the learner clicked a specific CTA.
- **Sectional start/submit:** actual first runs in the same exam, after the
  drill completion. A learner can start one sectional and submit a later
  eligible one. Retakes do not advance either stage.
- **Verified top-up:** after that submission, a captured, credited,
  non-reversed Razorpay order with a matching immutable recharge credit.
  Not checkout launch, a pending or failed order, bonus coins, or webhook
  delivery count. Deduplicated as one milestone per learner/exam.
- **First paid full-mock start:** after the verified top-up, within that
  window, and the first lifetime actual start in that exam while holding a
  coin-purchased entitlement. Both mock engines count; free, grandfathered,
  and admin sessions do not. A purchase without a session does not count.
  The query uses current entitlements, so fully refunded unlocks do not count.
  It does not assert those exact newly purchased coins were spent on the mock.

One learner can appear under more than one exam if they completed eligible
drills for each; an account-wide top-up can advance those separate journeys.
Do not sum across exam rows to report unique payers or revenue. Current admin
accounts are excluded. For an all-user or traffic-source conversion report, use
a separate acquisition/cohort definition; historical GA4 practice completion
events do not capture exam and cannot be joined reliably to credits. No event
backfill, tracking changes, or deployment is required to run this diagnostic.

## Contextual drill recommendation instrumentation

The result-screen offer is grouped with DP Coach's Next Best Move, before the
guest save and course nudges. It still requires a recoverable wrong answer,
a mapped sectional candidate, and verified availability; no extra tests,
coin prices, wallet rules or start confirmation change.

After the release, inspect these GA4 event names:

- `sectional_recommendation_eligible`: one mapped weak-topic opportunity
  per drill result, before fetching inventory. This is not an impression.
- `sectional_recommendation_shown`: at least half the actionable link in the
  viewport of a visible document, or a genuine activation of that link.
- `sectional_recommendation_clicked`: same-tab activation.
- `sectional_recommendation_preview`: the exact preselected sectional
  destination renders after the matching click.
- `sectional_recommendation_started`: the matching preview leads to a server
  confirmed new, correctly charged sectional start, not an admin/free,
  duplicate, rejected, or resumed attempt.

The client-local attribution marker expires after 30 minutes; changes to the
selection invalidate it. It may survive a same-tab login but is deliberately
not cross-device or cross-tab, and is not an authentication or authorization
mechanism. No learner ID, result ID, attempt ID, answer, or topic is sent to
GA4: payload has exam, paper index, question count and fixed origin. Existing
`sectional_start` and other wallet analytics remain unchanged.

Read these as prospective evidence, not historical reconstruction. Count the
five stages separately; compare the later stages with the actual observed
recommendations and matching clicks, not every saved drill completion. Privacy
suppression still applies to cohort reporting. Validate actual GA4 ingestion
after the bundled release, then observe a mature cohort before further
changes to UI, copy or pricing.
