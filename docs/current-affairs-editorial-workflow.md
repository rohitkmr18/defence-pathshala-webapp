# Current Affairs private editorial workflow

The preferred runner is now GitHub Actions. See the [exact setup and rollout/rollback runbook](current-affairs-rollout.md). Private-host/systemd examples below are optional alternatives.

The reporting interval is half-open, from the previous day’s 09:00 IST through the current day’s 09:00 IST. An event at exactly 09:00 belongs to the following edition. A delayed run takes the original intended edition date. Pass that date explicitly to the runner. A later reporting window can include related explanatory material up to 72 hours old when it is separately labeled and tied to a fresh event.

## Trusted runner

Run from the repository root with the locked frontend dependencies installed. Provide the existing server-side Supabase URL and service-role key through the trusted runner’s environment. Keep the input, review output and stage evidence in an access-controlled directory. Use isolated database credentials for rehearsal.

```sh
umask 077
node scripts/run-current-affairs-editorial.mjs YYYY-MM-DD adapters.json > review.json
```

The manifest provides `feeds`, `primaryHosts`, `verify`, and `assemble`.
Set `feeds` to a list of trusted HTTPS RSS or Atom endpoints with `url` and
`group` keys. The monitored groups are `india`, `international`, and
`independent`. Confirm candidate endpoints serve RSS/Atom rather than an HTML
feed directory, and configure the precise primary HTML hostnames in
`primaryHosts`. A trusted scheduler on a runner with the existing server-side
configuration can invoke the CLI at **03:30 UTC (09:00 IST)** with
`--today adapters.json`. It rejects early invocations. Use the dated form
to retry a prior edition, including after midnight.

- **Discover** fetches configured feeds directly, independently of the proposed manuscript. It filters by source timestamps within the edition interval. Feed history must reach the opening boundary and include at least one item at or after it for each required group. An unavailable or thin feed is reported separately. Supplement feeds during editorial research where needed. This check measures configured feed coverage rather than exhaustive news coverage.
- **Indian fallback** reads the official PIB all-ministry release index, RBI press-release archive and RBI RSS directory. The RBI press-release feed URL is discovered from that directory. Official release IDs unify HTML and feed links, and conflicting timestamps invalidate affected coverage. Date-only listings shortlist the two IST calendar dates that intersect the window. An independent primary fetch must confirm each shortlisted headline and an exact timestamp. PIB fallback requires the complete declared listing plus both boundary dates. RBI fallback requires a descending archive spanning both dates. Missing timestamps, incomplete history, conflicting times or a shortlist exceeding 96 items prevent that adapter from passing. Missing group coverage is recorded as a warning in the immutable review package; it does not block verified stories.
- **Verify** and **assemble** accept a private JSON path or a trusted command expressed as an argument array. Commands receive the interval, rubric and successful checkpoints on stdin and return JSON on stdout. They run with a minimal environment, a four-minute timeout and capped output. The proposed evidence includes `headline`, `eventAt`, official `sources` with `url`, `supports` and an exact short `excerpt`, and `context` entries with `publishedAt`, `label` and `linkage`. Record the eight rubric components under `scores`, deductions as `penalties: [{ points, reason }]`, and optional editorial `justification`. Scores guide ranking; only inconsistent score arithmetic blocks packaging. Assembly returns the full fields described in [Issue 47 acceptance](current-affairs-issue-47.md).
- **Primary-source checks** match the selected release URL and timestamp to discovery, independently fetch the cited HTML through bounded HTTPS with redirects disabled, and verify each proposed excerpt against the visible text. Each key fact must occur in an excerpt. Each MCQ answer must occur without its distractors in the cited excerpt. The review records the fetch time and response SHA-256. The current adapter treats the dated announcement as the fresh event. Context, interpretation, question phrasing and entailment still need editorial scrutiny. PDF-only releases, sources without timestamps and JavaScript-only bodies need a supported primary HTML equivalent.
- **Package** applies the publishing validator and the canonical active, production-eligible, content-eligible PYQ checks. It stores the manuscript, evidence and both the package and publication-source SHA-256 values. Use empty PYQ arrays with an explicit warning when no IDs can be confirmed.

On a stage failure, fix the input or transient dependency and rerun the same command. PostgreSQL retains successful checkpoints and records attempts, starts, failures, completions and expired leases. A concurrent runner gets `busy` while the stage owner holds its lease. The lease expires after five minutes and fences late completions. Three attempts are available for each stage. After exhaustion, inspect the recorded history and use a reviewed correction only once verification and assembly have been completed.

To store a corrected revision after editorial review, use the same validation and PYQ eligibility checks:

```sh
node scripts/run-current-affairs-editorial.mjs YYYY-MM-DD --revise verified.json editorial.json adapters.json > review.json
```

Identical snapshots reuse the original revision. A corrected revision requires fresh founder review. Review the full parsed `snapshot` alongside its `draftId` and package `sha256` through a private channel.

## Founder approval and publication

After explicit approval of the displayed review, the trusted founder GitHub account opens the existing issue titled `DP Current Affairs: publish YYYY-MM-DD` with a reference-only JSON body:

```json
{"schemaVersion":2,"operation":"publish","approved":true,"draftId":"<edition-date>-<package-sha256>","sha256":"<package-sha256>"}
```

The signed GitHub workflow and production Vercel handler authenticate the existing founder account and workflow, revalidate the immutable stored edition, and invoke the existing atomic PostgreSQL publisher through a wrapper. The wrapper serializes publication with revision insertion and rejects stale or missing references. A legacy v1 publish is denied by default. During retirement the database owner may record a reasoned, one-edition exception keyed by the exact approved source SHA-256. It can last at most 48 hours and cannot override a private draft. Expire or remove exceptions through the normal controlled release process. No exception is seeded by the migration. Keep new full payloads off GitHub, including when handling legacy recovery; the repository is public. The separate schema v1 connectivity check is read-only and remains available. Approval binds the reference in a founder-authored GitHub request. GitHub OIDC authenticates the workflow and actor identity. The existing connector’s assertion that a specific ChatGPT message represented founder approval remains a trust dependency.

Check the GitHub run, stored publication hash and public dated story page after a real approved release. An uncertain response requires independent verification before retry.

## Automation and release

A founder signed in to the existing application can retrieve the exact package at
`/api/current-affairs/editorial-review?date=YYYY-MM-DD`. It requires a verified
Supabase account matching server-side `ADMIN_EMAIL`, checks the stored digest,
and returns private, no-store JSON. A preview pointed at production storage
fails closed. Share only the dated link through notifications.

The existing ChatGPT automation remains enabled. The connected automation
lookup succeeds, which is distinct from the reported HTTP 404 in the management
interface or the scheduled runtime's ability to call a private service.
The existing GitHub connector can carry a publish reference after the founder's
single approval. The repository is public, so issues and Actions artifacts
cannot carry manuscripts. The founder browser endpoint provides authenticated
retrieval. It does not delegate the founder's Supabase session to ChatGPT.
Direct scheduled ChatGPT-to-runner trigger and in-chat private package delivery
need a supported authenticated connector and live acceptance. The trusted runner
can be scheduled separately at the same cutoff once source egress and editorial
commands are available.

Release requires explicit migration approval, then app deployment and a reference-only replay in isolation. The additive migration in `supabase/pending/20261128050329_current_affairs_editorial_workflow.sql` creates four RLS-enabled tables and service-role-only operations. Its pending location follows the repository’s applied-migration ledger convention. Anonymous and learner access is revoked. Existing approved editorial source and learner data require no backfill. The updated handler depends on the new database wrapper, so apply the reviewed migration before deploying the handler. Preserve the private tables on app rollback.

The runner uses the existing database and deployment stack. At one maximum-sized 512 KB review daily, the draft plus a copy in the final checkpoint use approximately 31 MB per 30 days before intermediate checkpoints, indexes, storage compression and retention. Provider charges and runner time depend on the selected adapters. This change adds no paid research provider.


The private-draft CI starts a disposable PostgreSQL 17 container with no published network port. It tests concurrent requests on separate connections, role denials, exact byte preservation, retries and the reference-based publication path. The regular Current Affairs regressions cover signed OIDC identities, the historical bridge, publisher rollback and reader behavior.

A Plus-compatible fallback is to have a trusted, network-enabled operator scheduler run `--today` at the cutoff with the existing server-side storage credentials, then let the founder open the dated authenticated review URL and approve the returned reference once. The daily GitHub Actions workflow now receives its database key only through the target GitHub environment secret, in the private execution step. It must never carry manuscripts or credentials in logs or artifacts. Its scheduled OIDC claims differ from the existing issue publication workflow. Scheduled private in-chat retrieval requires separately demonstrated access. An interactive ChatGPT Work browser session may reuse a founder sign-in, subject to site support and session expiry.

## Interim founder web review and scheduled operation

On an existing private, network-enabled host, run the scheduler wrapper at
09:00 IST. A UTC cron host can use this entry. The host's service account must
already receive the isolated or approved server-side Supabase URL and role
through its service environment. Keep the manifest outside the repository.

```cron
30 3 * * * cd /srv/defence-pathshala-webapp && /srv/defence-pathshala-webapp/scripts/schedule-current-affairs-editorial.sh /srv/defence-pathshala-private/adapters.json
```

The scheduler fixes the edition date across up to three attempts, rejects an open
window and resumes successful database stages. It logs the draft ID and SHA-256
after a verified write and suppresses manuscript output and failure details. Use
the runner in a private operator session when stage-level diagnostics are needed.
The verification and assembly commands in the manifest must be supplied and
operational on that host. Never place the service environment or drafts in
public Actions logs or artifacts. An explicit second argument selects a prior
edition date for isolated retests or approved editorial recovery.

The founder signs in with an email-confirmed account matching server-side
`ADMIN_EMAIL` and opens `/admin/current-affairs/review`. The browser independently
hashes the exact response bytes before showing the manuscript. The mobile review
includes the coverage report, warnings, DP scores, primary evidence, MCQs and
eligible PYQ references. The single **Approve & Publish** button sends the exact
draft ID and digest to a same-origin endpoint. The endpoint calls the same
atomic RPC as the GitHub workflow, so newer revisions, duplicate editions and
ineligible PYQs still fail inside the transaction.

Web publication is off by default. Enable `CURRENT_AFFAIRS_WEB_PUBLISH_ENABLED=true`
on production only after explicit release approval, or on the explicitly allowlisted isolated staging preview for acceptance.
Local deployments keep the action disabled. Preview publication additionally requires `CURRENT_AFFAIRS_STAGING_PROJECT_REF=pxfstrzceyxnweeaydvz` and that exact isolated database URL. The Preview review path
requires an isolated Supabase project and cannot read the production project.
The interim web review requires the founder to open the private review page.
Direct scheduled review in ChatGPT remains a separate acceptance requirement.

## 30 November acceptance update

Coverage completeness and score cutoffs are editorial guidance. Missing groups are
retained as warnings in the exact persisted package. Primary-source excerpts, event
times, factual support, unambiguous MCQ keys, canonical PYQ eligibility and immutable
approval remain mandatory. The CLI reads back the exact generated digest and bytes,
so a concurrent corrected revision cannot silently substitute a different manuscript.

The checked-in systemd timer runs at 09:00 Asia/Kolkata and catches a missed trigger
on host restart. Install the service and timer from `ops/current-affairs/` on the
private host after provisioning its manifest and service environment. Enable with
`systemctl enable --now dp-current-affairs.timer`. This does not disable the existing
ChatGPT automation. Host installation and a successful authenticated founder approval
remain required before retiring it.
