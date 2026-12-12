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
