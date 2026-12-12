# Defence Pathshala — Direct Google Search Console Integration

This integration replaces paid Search Console wrappers with Google's own free APIs.

## Architecture

DP calls Google Search Console server-to-server. Diagnostics use a read-only OAuth scope. Sitemap submission uses a separate service account and write scope.

The integration supports:

- Search Console property access verification
- sitemap listing
- sitemap re-submission
- URL Inspection
- Search Analytics page performance
- a combined monitoring snapshot for the DP PYQ SEO cohort

The application route is protected and is not exposed as a public analytics endpoint:

`/api/admin/seo/search-console`

## Required Google setup

1. In Google Cloud, create or reuse a project.
2. Enable the Google Search Console API.
3. Create a service account.
4. Create a JSON key for that service account.
5. In Google Search Console, open the property:
   `sc-domain:defencepathshala.in`
6. Grant the diagnostics service account enough property access to read Search Console data.
7. If using sitemap submission, create a separate service account and grant it the property access required to submit sitemaps.

No OAuth consent screen or interactive user login is required for this server-to-server integration.

## Vercel environment variables

Configure these server-side variables:

- `GOOGLE_SEARCH_CONSOLE_SITE_URL=sc-domain:defencepathshala.in`
- `GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL=<service-account-email>`
- `GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY=<private-key>`
- `GOOGLE_SEARCH_CONSOLE_WRITE_CLIENT_EMAIL=<sitemap-service-account-email>` for sitemap submission
- `GOOGLE_SEARCH_CONSOLE_WRITE_PRIVATE_KEY=<sitemap-service-account-key>` for sitemap submission
- `SEARCH_CONSOLE_READ_TOKEN=<strong-random-secret>` for optional automated diagnostics
- `SEARCH_CONSOLE_WRITE_TOKEN=<distinct-strong-random-secret>` for optional automated sitemap submission

For the private key, Vercel may store the multiline PEM directly. The application also accepts a single-line key containing literal `\n` sequences.

Never use a `NEXT_PUBLIC_` prefix for Google credentials.

## Protected API

Human administrators use a verified Supabase session and an administrator role in the protected `public.profiles` table. The browser must use the application's own origin for sitemap submission.

Automated integrations use `Authorization: Bearer <SEARCH_CONSOLE_READ_TOKEN>` for diagnostics and `Authorization: Bearer <SEARCH_CONSOLE_WRITE_TOKEN>` for sitemap submission. Migrate any approved clients using the retired shared admin or cron credentials before releasing R1A.

### Overview

`GET /api/admin/seo/search-console?action=overview`

Returns the configured property, sitemap state, /pyqs/ performance rows, and URL Inspection results for the default monitoring cohort:

- /pyqs/cds
- /pyqs/capf
- /pyqs/cds/history
- /pyqs/cds/history/modern-history

Additional `url` query parameters can override the cohort.

### Sites

`GET /api/admin/seo/search-console?action=sites`

Verifies that the service account can see the expected Search Console property.

### Sitemaps

`GET /api/admin/seo/search-console?action=sitemaps`

### URL Inspection

`GET /api/admin/seo/search-console?action=inspect&url=https://www.defencepathshala.in/pyqs/cds`

### /pyqs/ performance

`GET /api/admin/seo/search-console?action=performance&page_contains=/pyqs/`

Uses the latest settled 28-day period, ending three days before execution to avoid partially settled Search Console data.

### Submit sitemap

`POST /api/admin/seo/search-console?action=submit-sitemap`

The request defaults to the approved sitemap. If supplying a JSON body, use its canonical URL.

```json
{
  "sitemapUrl": "https://www.defencepathshala.in/sitemap.xml"
}
```

## Release gate

R1A production deployment requires founder approval, independent verification of the hosted role protections and administrator roster, and the staging checks below.

1. `action=sites` returns `sc-domain:defencepathshala.in`.
2. `action=sitemaps` returns the production sitemap.
3. URL Inspection for `/pyqs/cds` succeeds.
4. Search Analytics request completes without authentication/permission errors.
5. No credential is returned in any API response or log.

After that gate, add a low-frequency daily monitor and persist only normalized indexing/performance snapshots.

## Query and device reporting (SEO foundation branch)

The existing authenticated `performance` action now accepts:

- `dimensions=query,page,device` (unique values from query/page/device/country/date; default page).
- `page_equals=https://www.defencepathshala.in/pyqs/cds` (takes precedence over page_contains).
- `start_date=2026-10-01&end_date=2026-10-28` (paired valid inclusive dates).
- `start_row=0`, then 1000, 2000 etc. until fewer than 1000 rows return.

Repeat with `/pyqs/capf`. Fetch page totals separately from query rows: anonymised queries and API top-row limits mean query rows cannot reconstruct totals. Dates use Google's Pacific Time reporting calendar. The default ends three days ago and requests final data; this is a conservative reporting window, not a guarantee that every recent day is settled.

Compare exact singular and plural queries within each page filter. Neither a page's average position nor its total impressions establishes a ranking for an individual query. URL Inspection reads Google's index state; it does not request indexing. Request Indexing is a manual Search Console action.
