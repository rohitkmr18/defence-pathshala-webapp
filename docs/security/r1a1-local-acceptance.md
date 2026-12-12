# R1A.1 local acceptance and release handoff

**Local acceptance passed. Staging and production remain blocked pending separate founder approval and hosted verification.** [Parent draft PR](https://github.com/rohitkmr18/defence-pathshala-webapp/pull/263)

| Item | Verified locally |
| --- | --- |
| Initial commit in detached worktree | `cb4656ad66b0c61fbf07a947a159518e1b68f39c`, clean before implementation |
| GitHub main at initial verification | `63714f2e9830f869c9afac0911db4d3bb78a607f` |
| GitHub main at final verification | `46957c9b69fddb6c65814a8d11c486a8220f98dd` |
| PR #263 head | `cb4656ad66b0c61fbf07a947a159518e1b68f39c`, read-only ref lookup, no delta from reviewed head |
| Migration | `20261207171109_r1a1_profile_role_hardening.sql` |
| Migration SHA-256 | `a0c6ec996740fd56f4386d7c3057f4efc5b460def1ac80ad85b1daca2b649983` |
| Runtime | PostgreSQL 17.12, PostgREST 14.11, Supabase CLI 2.75.0, Node 22.23.5 and 24.19.0, Python 3.11.18 for backend tests |

Main advanced through PR #264 during the work. It changes AFCAT navigation and shares the dashboard shell and sidebar with R1A, with no schema or profile-write changes. A local merge-tree simulation found no textual conflicts and retained R1A’s administrator capability wiring. The local acceptance results apply to the founder-authorized PR revision. Re-run the combined navigation and authorization suites when integration is approved.

The migration is held in `supabase/pending` until separately approved. The repository disables automatic migration replay and the existing ledger test passed. The detached worktree has only uncommitted additive files. [Migration](../../supabase/pending/20261207171109_r1a1_profile_role_hardening.sql) · [Profile-access inventory](r1a1-profile-access-inventory.md)

## Implementation and permissions

- Revoke table and explicit column privileges from PUBLIC, anon, and authenticated on profiles and the optional profile view. Open back only authenticated SELECT, with the existing own-row RLS. The optional aggregate view retains its existing security-invoker behavior. No application path required a new profile-edit RPC.
- Fail closed on unexpected database owner, shape, RLS and policy expressions, role constraints, relevant trigger state, routine execution or security settings, private onboarding schema permissions, unknown dependent views, and unexpected API-role memberships or effective ACLs. The checks preserve trusted service rights and role counts. They intentionally reject drift for independent review.
- Replace the role guard comparison with `IS DISTINCT FROM` and preserve the existing service-role bypass condition. Signup, onboarding, preference writes, account cascade, and operator privileges are outside the ACL changes. No profile or preference data is touched by the migration.
- Set a 30-second statement limit for the dedicated migration connection and a 3-second local lock timeout. Profile and view ACL changes, validation, and PostgREST notification run as one atomic database statement. The tested CLI batch also rolls that statement back if a later SQL statement fails. A direct raw SQL rerun is same-state, while the CLI skips an applied ledger entry.

## Reconstructed assumptions

The staging-like fixture has six synthetic student records, a null-safe guard, staged preference grants, and no profile view. The production-like fixture has five synthetic students and one synthetic admin, the inequality guard, and a representative aggregate view. Both have the seven documented columns, profile constraints, own-row policies, and broad pre-change API-role profile grants. The ACL snapshots intentionally reflect the reported lack of explicit profile column ACLs. A third failure fixture injects residual profile and view column grants to prove cleanup.

The fixture imports only the reviewed onboarding wrappers, the NDA routine body, and the staging guard from repository SQL. The Auth schema and JWT helpers are minimal stubs, and signup is tested by inserting a synthetic Auth row and reading the result through actual PostgREST. GoTrue delivery and hosted account operations were outside this local rehearsal. The production view is reconstructed from described metadata, so its exact hosted definition and any nested dependencies still require inspection. The fixture counts are synthetic, distinct from the counts reported in Notion.

## Local evidence

The database ran as a dedicated container with `network=none`, only `lo`, no published ports or default route, and a tmpfs database directory. The harness verified the disposable database names, owner, major version, socket, data directory and loopback address before fixture SQL. PostgREST used two local ports, `4101` and `4102`, and a synthetic signing key. Docker test runs received no inherited hosted bindings. The database harness ran under the local Python 3.12 orchestrator, which used Docker exec for every SQL and HTTP call. FastAPI acceptance ran separately under Python 3.11.

| Effective access | Before in fixtures | After |
| --- | --- | --- |
| Anonymous profiles | SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER grants | None |
| Authenticated profiles | Same table grants, with own-row RLS where applicable | SELECT on own row |
| Anonymous production view | SELECT grant | None |
| Authenticated production view | SELECT and UPDATE grants | SELECT with underlying caller RLS |
| Profile and view service role and owner | Recorded effective table/column matrices | Exact same effective rights and grant options |
| Staging-like roles | 6 students, 0 administrators | 6 students, 0 administrators |
| Production-like roles | 5 students, 1 administrator | 5 students, 1 administrator |

Before and after fingerprints for all profile and preference rows matched. The CLI late-failure check restored the grants, guard, profile rows, and absent ledger entry. The lock test aborted at about three seconds, with no schema or ledger changes.

| Acceptance group | Result |
| --- | --- |
| PostgreSQL and actual PostgREST | 104 checks passed, including direct SQL and HTTP denials, isolation, RPCs, concurrency, view rules, post-migration cache refresh, role removal, residual grants, rollback, and repeat behavior |
| Node 22 auth/onboarding | 61 passed |
| Node 22 R1A, current affairs, OIDC, SEO and live-row application checks | 82 passed |
| Node 22 generic mock and AFCAT | 68 passed |
| Node 22 observed migration ledger and disposable legacy reconstruction | 2 passed |
| Node 24 compatibility subset | 84 passed |
| Python 3.11 backend auth/dataset and existing backend tests | 52 passed |
| Default Next.js production build and standalone TypeScript | Passed on Node 22 and Node 24 |
| Scoped ESLint and baseline identity check | Scoped lint clean. Repository-wide 28 errors and 42 warnings exactly matched the reviewed PR diagnostics by file, rule, severity, message and position. No application source files changed. |

The application role-removal assertions use the actual PostgREST rows captured before and after service demotion, with a synthetic verified-user adapter. The existing application auth, publishing, Google, and dataset suites use synthetic services. The existing alternate webpack type error is outside the default build and remains technical debt.

### Commands and runtime inputs

- Git verification used `git ls-remote origin refs/heads/main refs/pull/263/head` and `git worktree add --detach <local-dir> cb4656ad66b0c61fbf07a947a159518e1b68f39c`.
- The candidate filename came from `supabase migration new r1a1_profile_role_hardening` in a temporary CLI project. PostgreSQL binaries came from the Debian 17.12 client and server packages, extracted locally. Actual PostgREST and CLI binaries came from pinned public releases. The compact database container used Debian trixie-slim with `--network none` and `--tmpfs /db:uid=65534,gid=65534,mode=0700,size=256m`. PostgreSQL started with `-D /db -h 127.0.0.1 -k /tmp -p 5432`.
- Run `python3 scripts/test-r1a1-profile-role.py --prepare <local-evidence-dir>` on a fresh, provisioned disposable container named `r1a1-disposable`. The runner uses the fixed test binary paths declared at its start and refuses nonmatching network/storage/identity. Its isolated CLI project contains only the candidate, and passes a loopback `--db-url` to `supabase migration up`. The PostgreSQL and PostgREST fixtures use synthetic credentials.
- The frontend lockfile and backend requirements hashes match the original installs using `npm ci --prefix frontend` and `python -m pip install -r backend/requirements.txt`. Regression commands used the CI auth group and `node --experimental-strip-types --test` for authorization, publishing, SEO, mock and AFCAT suites, `node --test --experimental-test-isolation=none scripts/test-migration-ledger.cjs`, and `python -m pytest -q -p no:cacheprovider backend/tests`.
- Build and static validation used `npm run build --prefix frontend`, standalone `tsc --noEmit --incremental false`, and `eslint . --format json` plus explicit admin/auth/current-affairs scoped ESLint. Node 24 ran the same Next.js and TypeScript entry points. Loopback fixtures provided synthetic Supabase responses and cached font assets.

For a repeatable local startup, put the extracted Debian packages in a directory mounted as `/pg`. Put the executable static PostgREST and curl binaries, and a local file `init-password` containing the fixture-only password `r1a1-disposable-postgres`, in the tools directory. Use the reviewed CLI binary directory for `/r1a1-cli`. These are local paths with read/execute permissions for the disposable container user. The local Debian guest libraries were mounted read-only for matching PostgreSQL dependencies.

```sh
docker run -d --name r1a1-disposable --network none \
  --tmpfs /db:uid=65534,gid=65534,mode=0700,size=256m --user 65534:65534 \
  --mount "type=bind,src=$r1a1_pgroot,dst=/pg,readonly" \
  --mount "type=bind,src=$r1a1_tools,dst=/r1a1-tools,readonly" \
  --mount "type=bind,src=$r1a1_cli,dst=/r1a1-cli,readonly" \
  --mount type=bind,src=/usr/lib/x86_64-linux-gnu,dst=/usr/lib/x86_64-linux-gnu,readonly \
  debian:trixie-slim /bin/sh -ec '
    /pg/usr/lib/postgresql/17/bin/initdb -D /db --username=postgres --no-locale -E UTF8 \
      --auth-local=trust --auth-host=scram-sha-256 --pwfile=/r1a1-tools/init-password
    exec /pg/usr/lib/postgresql/17/bin/postgres -D /db -h 127.0.0.1 -k /tmp -p 5432
  '
python3 scripts/test-r1a1-profile-role.py --prepare /tmp/r1a1-evidence
```

## Release procedure after separate approval

1. Independently inspect the intended staging project and capture the baseline with [the proposed read-only inspection SQL](r1a1-hosted-inspection.sql). Confirm catalog definitions, role memberships, service privileges, Auth triggers, database function bodies, exposed REST schemas, and the absence of unreviewed external direct profile writes. Match the target project and separately reviewed deployed revision. Reconcile the hosted ledger across staging and production before deciding how to register the candidate.
2. Review the one migration and confirm its fingerprint. Stage only the approved file in a dedicated migration input directory. Use the tested transaction semantics and record the actual ledger receipt. Avoid replaying repository history. If a precondition or timeout fails, preserve the logs, inspect drift, and extend the approved migration in a new review.
3. Re-run the read-only catalog inspection and compare grants, role counts, guard signature, view mode, and the ledger receipt. Verify the schema-cache refresh and approved staging smoke cases using isolated data. Negative destructive checks in this task were confined to disposable PostgreSQL.
4. Confirm the administrator roster privately against immutable Auth UUIDs and approved owners in each environment. Require separate authorization for any role assignment or removal. Record the approved actor, target, prior role, outcome and approver in the operator audit system.
5. Coordinate verified frontend and backend revisions. Confirm protected staging deployment, appropriate Node runtime, correct staging and production Supabase URLs/issuer, backend and approved Google Sheet targets, Search Console consumer migration, dedicated credentials, and optional publishing connectivity. Credential rotation and deployment each require their own approval.

On migration failure, verify full SQL rollback and the ledger state before retrying. After a successful migration, restrict admin ingress if application rollback is needed, preserve the hardened grants and logs, then revert frontend/backend together if necessary. Repair unexpected legitimate write needs with a narrowly scoped, separate RPC or forward migration. Do not restore broad profile grants. The hosted roster, exposed schemas and dependent routines, release bindings, and complete migration reconciliation remain independent blockers.
