# R1A profile role integrity proposal

Production deployment is blocked until an independent hosted baseline review verifies the database role boundary and the founder approves the administrator roster. This proposal is separate from the migration ledger.

The repository reconstruction records broad table privileges on `public.profiles` for `anon` and `authenticated`. Its `prevent_role_change_trigger` guards updates. The checked-in onboarding RPC and signup trigger create profiles with the `student` default or an explicit `student` value. Hosted grants, RLS policies, trigger definitions, memberships, role-changing routines, and rows can differ from the reconstruction.

## Proposed migration if hosted verification finds a gap

1. Inventory direct, inherited, and column-level privileges, table ownership, exposed views and RPCs, and the trigger and RLS definitions. Confirm every supported client profile write and every legitimate privileged writer.
2. In a separate reviewed migration, revoke table-level profile privileges from `PUBLIC`, `anon`, and `authenticated`. Remove pre-existing column-level and inherited write paths that allow changes to `role`, including paths through exposed routines. Preserve authenticated `SELECT` with the own-row RLS policy. Grant authenticated column-level updates only for profile fields that an inventoried client workflow needs. Keep signup and onboarding writes in the existing constrained routines.
3. Ensure `role` remains non-null, defaults to `student`, and permits only `student` and `admin`. Verify that the role guard is enabled. Require trusted operator privileges for assignments and removals. Confirm that neither public nor ordinary authenticated database callers can insert a privileged row, change the role, or bypass the boundary through another object.
4. Verify signup, onboarding, and profile reads in a disposable Supabase reconstruction. Independently verify the hosted protection and administrator roster before enabling the release. Record verified administrator IDs through the founder's private review process.

No hosted queries or mutations were performed for this proposal.

## Deployment and rollback

- Configure the server-only `BACKEND_URL` and the backend's approved `GOOGLE_SHEET_ID` and `GOOGLE_SHEET_WORKSHEET`. Validate the Supabase issuer and signing-key compatibility in staging.
- Inventory external Search Console consumers. Move authorized clients to dedicated `SEARCH_CONSOLE_READ_TOKEN` or `SEARCH_CONSOLE_WRITE_TOKEN` credentials. Use a separate Google service account for sitemap writes. Rotate any credentials previously bundled in the browser or shared between capabilities before opening administrative access.
- Verify GitHub OIDC issuance and staged atomic-publishing readiness using the existing release process. The approved issue-triggered workflow and its production checks retain their existing configuration.
- Before deployment, retain the last verified frontend and backend revisions. If rollback is necessary, restrict the affected administrative routes at ingress first, then revert the frontend and backend together if required. Keep profile protections and credential rotations in place. Preserve the publication and synchronization audit logs. Verify any ambiguous write outcomes before retries or data corrections.
