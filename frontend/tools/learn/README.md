# Physics founder pilot

Private offline snapshot only. Keep input and output outside the checkout. The HTML contains all answers and videos. Never serve it to learners or add it to Git. Use Python 3 with PyMuPDF and run without -O (assertions check extraction).

    python tools/learn/build.py /absolute/private/input /absolute/private/pilot.html

The input directory contains masters/DP-M1.{1..5}-*.mp4 (exactly one reviewed candidate each), notes1.pdf through notes5.pdf and Drive text exports named after the original quiz, MCQ and final assessment PDFs with .txt appended. This parser matches only this reviewed M1 layout. Check extracted options, explanations and diagrams before publication. Open the result offline or set DP_LOCAL_PILOT_HTML to its absolute path and visit /admin/learn/pilot as an admin on next dev. All progress stays in that browser. Shrink to 390px and verify Contents, seek, refresh, reading, assessment and retake. The development route returns 404 in production.

## Drive production contract

Preserve existing folders and names. For new work put one approved subtitled MP4, revision PDF, quiz JSON and answer key in the subject/module/lesson folder. Keep review versions separate. Store a module assessment at module level. No VTT required. For each quiz use an array of objects with stable id, stem, options (four strings), correctIndex (zero-based), explanation and topicIds. Include image references for diagrams. Reject ambiguous matches, drafts, missing assets and unresolved answers. Explicitly approve a manifest before sending any bytes to paid storage.

## Next implementation

Scan read-only by folder ID with pagination. Match subject and numeric module/lesson IDs, map legacy aliases and record Drive file ID, revision, checksum and role. Produce a dry-run diff. Queue changed assets only, checkpoint retries, validate provider readiness, then atomically switch draft versions. Keep previous live assets on failure. Deletion in Drive must never unpublish a lesson automatically.

Use separate course access checks alongside existing mock ownership. Share stable lesson activity IDs across bundles. Store user progress with owner-only policies. Score answers server-side and issue expiring playback after entitlement checks. Keep progress and quiz scores independent. No production schema changes in this pilot.
