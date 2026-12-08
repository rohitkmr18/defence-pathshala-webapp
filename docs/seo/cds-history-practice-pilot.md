# CDS History guest practice pilot

Pilot URL: `/pyqs/cds/history`. The archive, canonical URL, existing metadata, and year and topic links remain in place. The new starter renders a selected text-only question with recorded provenance and exposes only set sizes the archive can support. It links to the existing GS History player with an explicit 25/50/100 limit. An incomplete response is shown as an unavailable set rather than silently reducing it.

## Acceptance
- A signed-out visitor can choose any available set length, check answers or skip, and finish without a sign-in prompt. The same attempt stays on this device until the learner opts in.
- The results page offers “Save my progress.” Login and onboarding use the same return URL and device session identity. After auth the server creates an account-owned session and finalizes it using the existing answer validation. An unconfirmed save retains the local result and shows a retry action. Only a confirmed save gets credited.
- Mobile: verify the starter, question text, set buttons and results at 390px. Desktop: confirm the archive and responsive starter. Keep the page indexable and check the sitemap and adjacent routes before merge.

## Measurement and rollout
Baseline (Google Web Search, 9 Nov–6 Dec 2026): NDA guide 8,939 impressions / 43 clicks; CDS guide 6,388 / 12; CDS History 4,024 / 81; NDA PYQs 3,083 / 66; CDS PYQs 2,092 / 84. Keep Search Console position, query mix and device alongside CTR. Use comparable settled date windows; launch-week variation and search position can distort changes.

The existing GA4 data layer records `practice_start`, `practice_complete`, `practice_guest_saved` and `practice_onboarding_complete` with `origin=seo_cds_history`. Practice events also report the set size. These events do not send IDs, answers or personal details in their payload. Origin attributes the landing experience, not Google acquisition: filter organic source/medium separately. No PostHog SDK is wired in this repository. Replicate the funnel in PostHog only through the separate analytics integration; do not claim PostHog is collecting these events.

Next: audit query and position for NDA and CDS guides before changing their snippets. Roll the starter out to NDA and CDS PYQs only once mobile acceptance and measured practice conversion justify expanding it. Keep changes in review until approved.
