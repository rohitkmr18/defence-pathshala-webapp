# DP Learn staging pilot

This isolated SQL proposal belongs outside automatic migrations. Use a disposable staging Supabase project only. The default app has no Learn pilot links and the course page and endpoint return 404 when disabled. No existing article, mock or wallet data is migrated.

## Staging procedure

1. Apply pilot.sql once in an empty staging project with Auth. Create a private learn-private bucket without public read policies. Use only reviewed MP4 and JPEG files. Do not put content, questions, IDs or credentials in Git.
2. Load course, module and curriculum rows in one transaction. Reuse a module ID across courses to share progress. Order activities by ordinal within each module. Give each video its duration in whole seconds rounded up and one storage object path, each reading ordered page paths and each quiz/assessment ordered questions with four choices and a zero-based correct index. Keep activity IDs immutable. Give edited assessments new IDs. Validate assets, ordered groups, question counts and answer keys before granting access.
3. Grant selected staging users expiring dp_learn.access rows. No automatic admin bypass. Set NEXT_PUBLIC_LEARN_PILOT=1 only on a private preview using the staging Supabase URL, anon key and matching server-only service role. LEARN_STAGING_URL must exactly match NEXT_PUBLIC_SUPABASE_URL. Do not reuse production credentials. Rebuild and visit /learn/courses.
4. Test separate accounts, expiration, media playback and cross-device resume. Signed media URLs can remain usable for up to an hour. The preview trusts watch telemetry and does not certify attendance. Submitted quizzes persist, unfinished answers do not. Completion requires 90% unique seconds, marking readings read, submission of practice and 70% on assessment. Retaking preserves earned completion. The progress percentage counts activities equally.
5. Disable by removing the preview flag and rebuilding. Revoke access rows and remove temporary staging media after the review. Production streaming, purchases, Mistakes Vault, Drive ingestion and guest discovery are separate changes.

## Offline SQL checks

Copy test.mjs and pilot.sql into a temporary directory, install @electric-sql/pglite@0.6.3 there and run node test.mjs. The test creates synthetic roles and accounts only inside an in-memory Postgres instance. It never contacts Supabase.
