# Current Affairs 2.1 operation and rollout

## Runner decision

Use `.github/workflows/current-affairs-daily.yml` on GitHub-hosted Ubuntu. No
persistent host or systemd installation is required. Supabase retains checkpoints,
leases, attempts and immutable drafts after the disposable runner exits.

Cron `30 3 * * *` means 09:00 IST. GitHub may delay dispatch; the half-open reporting
window still ends at 09:00 IST for the selected date. Retries supply that same date.
The wrapper freezes the latest closed edition date at startup, including before
09:00 IST. Production runs require the default branch and repository variable
`CA_EDITORIAL_RUNNER_ENABLED=true`; leave it unset until acceptance.

Generation never approves or publishes. The founder opens
`/admin/current-affairs/review`, reviews the full persisted manuscript and approves
once. The application sends the exact digest to the existing atomic publisher.

A working `verify`/`assemble` adapter manifest was not available in this workspace.
The repository has discovery, verification of adapter claims and packaging, but
not autonomous manuscript generation. Do not activate daily operation with fixed
historical files or synthetic fixtures. Existing trusted adapter commands must
receive checkpoint JSON on stdin and return the established JSON contract on
stdout. Commands must work on fresh Ubuntu with existing Python/Node dependencies;
inline Python/Node commands in the private manifest are supported. Adapter
subprocesses deliberately inherit no service credentials or other secrets.

## Operator configuration

Run from an authenticated operator terminal. `/secure/dp/` paths below identify
private operator inputs that must be provided, not repository files.

```sh
gh api --method PUT repos/rohitkmr18/defence-pathshala-webapp/environments/current-affairs-staging
gh api --method PUT repos/rohitkmr18/defence-pathshala-webapp/environments/current-affairs-production
gh secret set SUPABASE_URL --repo rohitkmr18/defence-pathshala-webapp --env current-affairs-staging --body https://pxfstrzceyxnweeaydvz.supabase.co
gh secret set SUPABASE_SERVICE_ROLE_KEY --repo rohitkmr18/defence-pathshala-webapp --env current-affairs-staging < /secure/dp/staging-service-role-key
gh secret set CA_EDITORIAL_ADAPTERS_JSON --repo rohitkmr18/defence-pathshala-webapp --env current-affairs-staging < /secure/dp/adapters.json
gh secret set SUPABASE_URL --repo rohitkmr18/defence-pathshala-webapp --env current-affairs-production --body https://afhwegrxnvgsqbqadvwr.supabase.co
gh secret set SUPABASE_SERVICE_ROLE_KEY --repo rohitkmr18/defence-pathshala-webapp --env current-affairs-production < /secure/dp/production-service-role-key
gh secret set CA_EDITORIAL_ADAPTERS_JSON --repo rohitkmr18/defence-pathshala-webapp --env current-affairs-production < /secure/dp/adapters.json
```

In GitHub's production environment deployment-branch settings, restrict secrets
to the default branch. Do not add another required daily approval. The founder's
application approval is the publication decision. The wrapper checks an exact
URL for each target so a staging job cannot target production.

After the workflow exists on the default branch:

```sh
gh workflow run current-affairs-daily.yml --repo rohitkmr18/defence-pathshala-webapp --ref main -f target=staging -f date=2026-11-30
```

GitHub requires the workflow to exist on the default branch for dispatch. Before
merge, rehearse from a private operator shell with `CA_EDITORIAL_TARGET=staging`,
`CA_EDITORIAL_DATE=YYYY-MM-DD`, `NEXT_PUBLIC_SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY` and `CA_EDITORIAL_ADAPTERS_JSON` exported, then run:

```sh
node scripts/run-current-affairs-actions.mjs
```

## Hosted acceptance

Vercel CLI on the selected workspace reports Logged out. Authenticate there:

```sh
XDG_DATA_HOME=/tmp/ca-vercel-data XDG_CACHE_HOME=/tmp/ca-vercel-cache npm exec --cache /tmp/ca-npm-cache --yes --package=vercel -- vercel login
XDG_DATA_HOME=/tmp/ca-vercel-data XDG_CACHE_HOME=/tmp/ca-vercel-cache npm exec --cache /tmp/ca-npm-cache --yes --package=vercel -- vercel whoami
```

Using the same CLI and XDG settings from `frontend/`, run
`vercel link --project defence-pathshala-webapp --scope rohitkmr18`, then
`vercel curl https://EXACT_PREVIEW/api/current-affairs/editorial-review?date=YYYY-MM-DD`.
An application JSON 401 without a Supabase session is expected; a Vercel login
page does not prove application access denial. For browser tests, use the linked
project's development OIDC token as an origin-scoped
`x-vercel-trusted-oidc-idp-token` header. Never print tokens or disable app auth.

Preview configuration, scoped to `feature/current-affairs-2-1`:

```text
NEXT_PUBLIC_SUPABASE_URL=https://pxfstrzceyxnweeaydvz.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<staging key, sensitive>
ADMIN_EMAIL=<confirmed synthetic founder in staging, sensitive>
CURRENT_AFFAIRS_WEB_PUBLISH_ENABLED=true
CURRENT_AFFAIRS_STAGING_PROJECT_REF=pxfstrzceyxnweeaydvz
```

Both publication variables have been configured on that preview branch. The
allowlisted staging reference is also fixed in code; substituting the production
reference cannot permit preview writes. Production requires the exact production
URL, production Vercel environment and publication switch. Founder auth always
applies.

Use synthetic drafts only. Verify anonymous and confirmed student GET/POST denial,
unconfirmed founder denial, confirmed founder access, complete mobile manuscript
and all MCQs, exact downloaded SHA, one approval, database counts/source hash,
duplicate retries without inserts, stale revision rejection and uncertain-response
recovery. Revoke temporary share links after use. These hosted assertions remain
unaccepted until run with real Supabase sessions against the preview.

## Privacy

The daily workflow uploads no artifacts. Secrets are scoped to the runner step;
dependency installation receives none. The wrapper captures both child streams,
prints only validated draft ID/digest, emits a fixed failure message and deletes
its mode-0600 manifest in `finally`. Tests inject private-output sentinels and
verify output stripping and cleanup on success/failure. Private database stage
history supplies diagnostics. Do not enable Actions debug tracing or add environment
dumps, manuscript summaries or artifacts. Inspect actual daily run logs and the
artifact inventory before claiming live privacy acceptance.

## Production release and rollback

The migration remains pending at
`supabase/pending/20261128050329_current_affairs_editorial_workflow.sql`.
Do not merge or apply it to production before hosted acceptance passes. Staging
already has the editorial schema. PostgreSQL regressions rehearse application,
access controls, byte preservation, atomic publication and safe retries.

Release order:

1. Record passing hosted synthetic acceptance for the exact commit/deployment.
2. Apply the existing pending migration through the controlled release process;
   reconcile the applied-migration ledger. It is additive, needs no learner-data
   backfill and seeds no legacy publication exceptions.
3. Deploy the accepted app. Set production `CURRENT_AFFAIRS_WEB_PUBLISH_ENABLED=true`
   only after verifying RPC availability.
4. Run the wrapper once with real production discovery/adapters. Verify persisted
   review bytes through founder auth, then publish only after founder approval.
5. Enable the schedule after end-to-end acceptance:

```sh
gh variable set CA_EDITORIAL_RUNNER_ENABLED --repo rohitkmr18/defence-pathshala-webapp --body true
```

Keep the existing ChatGPT automation enabled until repeated scheduled runs and
approved publications demonstrate reliability. GitHub Actions has no exact-time
SLA. Retry failed runs with the original date, not another edition.

Rollback first disables generation:

```sh
gh variable set CA_EDITORIAL_RUNNER_ENABLED --repo rohitkmr18/defence-pathshala-webapp --body false
```

Set production `CURRENT_AFFAIRS_WEB_PUBLISH_ENABLED=false`, then redeploy or roll
back the app to its prior known-good deployment. Preserve private tables,
checkpoints and immutable drafts. Do not drop the schema or rewrite/delete an
approved edition. Duplicate-date publication is a safe conflict. Keep legacy
publication denied without newly granting exceptions. The existing ChatGPT daily
automation remains the fallback until replacement acceptance.
