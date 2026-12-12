# Defence Pathshala: one founder merge, one launch

Status: **HOLD**. This note is a preparation checklist, not authorization to change production.
Keep the current production deployment unchanged until all blocking items are signed off.

## Release candidate and single merge

- Both PRs remain drafts. #271 now targets `main` and includes the wallet changes from #270; #270 is retained as the reference draft, not a separate merge.
- To make one merge the public launch, use the combined history as one candidate. Review the combined #271 diff against the production branch and verify it includes the wallet, full mocks, and sectional changes, and run CI, SEO and the exact-candidate smoke test against that base. Do not merge both PRs independently for this mode. Do not silently discard a change or close the superseded PR without the founder's decision.
- Confirm Vercel actually deploys the configured production branch and previous good deployment is recorded. Arrange final production environment settings for the new deployment, without redeploying current production. Freeze unrelated production deployments during the cutover so a different commit cannot pick up staged launch settings. The founder alone merges. Vercel successfully deploying that merge is the activation point; a GitHub merge alone is not proof the launch is healthy.

## Prerequisites before opening the merge window

1. **Backup and approvals.** Verify a restorable production database backup in an isolated target (managed recovery if available, otherwise an agreed backup method). Retain the existing payments, consumer, accounting and founder approval gates described in [production-rollout.md](./production-rollout.md); reconcile plan amounts and bonus counts against the approved final price sheet and storefront. No card details, keys or DB passwords in GitHub, chat, or this checklist.
2. **Database and paid catalogue.** Install and verify the approved role, wallet, startup bonus and sectional migrations in order, while no launch code or sales is exposed. Set the welcome grant to 30 for future claims through the audited setting; leave past grants alone. Create a new private production sectional release with a `dp-sec-prod-` ID using the approved immutable content lock. Verify manifest SHA, each fixed set and exam eligibility, and per-set counts/ordinals against the protected approval. Do not copy free preview passes, reviewer IDs, attempts, ledgers or any account data. The free playtest ID is not a production release. Stage and audit paid products, prices, pack availability, and the grandfathering cutoff. Keep both NDA Maths drafts hidden unless included in the actual launch approval; if included, verify exact versions and activate only the two approved papers. Preserve all historical results and access.
3. **Payment processing.** Confirm live merchant approval and approved pack terms, configure live credentials in production-scoped Vercel secrets, and prepare the signed `payment.captured` webhook. Verify the exact signature/order/INR/capture rules, one ledger credit per successful payment and zero on failure or duplicate report. Preserve the reconciliation route for in-flight orders. A real-money canary is a separate controlled approval, not implied by staging permissions. If it is required before the founder merges, establish an isolated verified route first; do not send production events into a preview/test wallet. Unverified live setup is a no-go.
4. **Exact-candidate rehearsal.** Run the paid path in an isolated staging release, not the currently free playtest flow: guest → sign-in → welcome coins, sufficient and insufficient balance, full mock unlock/returning learner, 25/50 sectional deduction and retry, exhausted inventory, resume, analysis, free retake, administrator navigation, and both NDA Maths language switches if in scope. Paid and zero-charge flows must not cross environments. Test protected preview and actual production-like config, no real users charged.
5. **Deployment gate.** Configure verified production targets and switches before the founder merge only after the above: wallet app + production flags, wallet DB setting, mock production flag, sectional production + attempt flags with the sealed production ID, live payment flag only with approved live credentials, and the independent NDA Maths production flag only if approved. Preview flags and QA allowlists have no role in production. Catalogue and payment controls are not bypassed by the merge. Record owner, exact deployment/commit and all evidence. If any checklist entry lacks evidence, hold the merge.

## After the founder merges

- Verify Vercel production deployment on the intended commit and real domain. Check guest sign-in, catalogue prices, existing entitlements, the sealed release IDs, and authorised learner/admin smoke without exposing any private questions or answer keys.
- Use the approved production verification and payment reconciliation procedure; do not count a 200 webhook response as a credit. If anything is unsafe, stop new orders first; keep webhook/reconciliation available for in-flight captures and use the rollback strategy from the existing rollout plan. Do not revert past learner results or re-import a release over existing exposure.

## Directly observed baseline

- Production checked read-only: `dp_wallet` and `dp_sectional` are absent; NDA Maths 01/02 are both DRAFT there. No production writes were made.
- Protected staging candidate has 117 complete fixed sets / 2,925 items as of the baseline check. This is not a production import or a promise that the final approved lock uses the same count.
- Test Mode credit and protected browser flows have evidence. Production restore evidence, exact private import/read-back, live credential/webhook readiness and final merge authorization are still open.

### Rehearsal evidence

- Production dashboard checked again: the project is on Free with no managed scheduled backups and no PITR. Keep production migrations on hold until a backup has been restored successfully to a separate destination. Do not reset production credentials or upgrade without explicit approval.
- Read-only catalogue baseline: three published generic full mocks (CDS GK, CDS English, CAPF Paper I) and four published AFCAT full mocks. Protected staging has a different AFCAT catalogue size, so the release cannot silently omit a production paper. Confirm grandfathering against the exact production set when preparing launch.
- Held staging inventory verification: 117 fixed sets, 2,925 distinct items, source lock SHA-256 `dde31b74759f73671db964fdfa40c9aa909ef2d782d9327b208870dd5fdea4c3`. No questions were copied to production.
- Protected paid staging test: 25-question start charged 10 test coins once; retry reused the same attempt; analysis was unavailable before submit; retake charged zero. The 50-question paid path and live Razorpay verification are not claimed by this test.

### Live webhook and recharge cutover

- Use `https://www.defencepathshala.in/api/wallet/webhook` for `payment.captured` only. The production-only `RAZORPAY_WEBHOOK_SECRET` must match the Razorpay dashboard signing secret. Register the production endpoint after its receiver is deployed; never point Live events at a test or preview wallet.
- `RAZORPAY_ALLOW_LIVE=true` enables the Live gateway configuration for webhook processing and reconciliation on the production deployment; it does not by itself open new orders. Keep `RAZORPAY_LIVE_CHECKOUT_ENABLED` unset during receiver verification. A 2xx delivery acknowledgement alone is not evidence of a wallet credit.
- For a separately approved real-money canary, set production-only `RAZORPAY_LIVE_CANARY_USER_ID` to the exact authenticated founder test account UUID; keep public checkout off. Verify a captured payment credits the right wallet once, repeats do not credit again, and a different account cannot create an order. Remove canary access when done. Only then may the owner approve `RAZORPAY_LIVE_CHECKOUT_ENABLED=true` for public recharge. Turning off public checkout (and removing canary access) leaves signed delivery and reconciliation enabled for in-flight orders.
