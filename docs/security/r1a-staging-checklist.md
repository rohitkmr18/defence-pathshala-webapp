# R1A staging execution checklist

**Gate** — Keep PR #263 draft and keep the Vercel branch exclusion in place. Each hosted action requires separate founder approval.

- [ ] Confirm the review SHA and green GitHub CI. Match the intended Supabase staging project, PostgreSQL version, exposed schemas, migration ledger, and isolated frontend and backend bindings.
- [ ] Capture the staging baseline with the [read-only inspection SQL](r1a1-hosted-inspection.sql). Review profile owners, effective grants, role memberships, trigger and RPC definitions, view dependencies, external profile writers, and aggregate role counts. Verify the authorized administrator roster privately.
- [ ] After migration approval, stage only [migration 20261207171109](../../supabase/pending/20261207171109_r1a1_profile_role_hardening.sql). Verify SHA-256 `a0c6ec996740fd56f4386d7c3057f4efc5b460def1ac80ad85b1daca2b649983`. Run it with the reviewed transactional migration runner against the verified staging project. Record the ledger entry and keep the preflight and execution logs.
- [ ] Recheck effective grants, trusted service rights, role counts, and PostgREST schema-cache refresh. Verify approved staging signup, onboarding and profile editing, own-row isolation, administrator revocation, and dashboard/AFCAT navigation. Use approved staging identities and synthetic records.
- [ ] Verify the approved dataset sheet and tab, issuer and backend bindings, current-affairs OIDC connectivity, and Search Console read/write separation. Any real administrator assignment, credential change, or protected staging deployment needs separate authorization.
- [ ] If the migration aborts, verify ACLs and the ledger before retrying. If the application must roll back after a successful migration, restrict admin routes and revert the frontend and backend together while retaining the hardened grants and audit evidence. Forward-repair any validated compatibility issue.

[Local acceptance and release procedure](r1a1-local-acceptance.md)
