import { searchConsoleOptions } from "@/lib/search-console-options";
import { createHash, timingSafeEqual } from "node:crypto";
import { checkIsAdmin, hasSameOrigin } from "@/lib/admin";
import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_MONITOR_URLS,
  DEFAULT_SEARCH_CONSOLE_SITE,
  getSearchConsoleOverview,
  inspectSearchConsoleUrl,
  isSearchConsoleConfigured,
  listSearchConsoleSites,
  listSearchConsoleSitemaps,
  querySearchConsolePerformance,
  submitSearchConsoleSitemap,
} from "@/lib/google-search-console";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function privateJson(data: unknown, init: ResponseInit = {}) {
  return NextResponse.json(data, { ...init, headers: { "Cache-Control": "no-store" } });
}

function isSearchConsoleMachine(authorization: string, capability: "read" | "write") {
  const readKey = process.env.SEARCH_CONSOLE_READ_TOKEN;
  const writeKey = process.env.SEARCH_CONSOLE_WRITE_TOKEN;
  const key = capability === "read" ? readKey : writeKey;
  const bearer = /^Bearer ([^\s]+)$/i.exec(authorization)?.[1];
  if (!key || !bearer || readKey === writeKey || key === process.env.SUPABASE_SERVICE_ROLE_KEY) return false;

  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(key), digest(bearer));
}

async function authorize(request: NextRequest, capability: "read" | "write") {
  const authorization = request.headers.get("authorization");
  if (authorization !== null) {
    return isSearchConsoleMachine(authorization, capability)
      ? { actor: `search-console-${capability}` }
      : { response: privateJson({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (capability === "write" && !hasSameOrigin(request)) {
    return { response: privateJson({ error: "Invalid request origin" }, { status: 403 }) };
  }
  const access = await checkIsAdmin();
  return access.isAdmin ? { actor: access.user.id } : {
    response: privateJson({ error: "Admin authorization required" }, { status: access.user ? 403 : 401 }),
  };
}

function integrationUnavailable() {
  return privateJson({ error: "Search Console upstream request failed" }, { status: 502 });
}

export async function GET(request: NextRequest) {
  const access = await authorize(request, "read");
  if (access.response) return access.response;

  const action = request.nextUrl.searchParams.get("action") || "overview";

  if (!isSearchConsoleConfigured()) {
    return privateJson(
      {
        configured: false,
        siteUrl: DEFAULT_SEARCH_CONSOLE_SITE,
        requiredEnvironmentVariables: [
          "GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL",
          "GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY",
        ],
      },
      { status: 503 },
    );
  }

  try {
    switch (action) {
      case "sites":
        return privateJson(await listSearchConsoleSites());

      case "sitemaps":
        return privateJson(await listSearchConsoleSitemaps());

      case "inspect": {
        const url = request.nextUrl.searchParams.get("url");
        if (!url) {
          return privateJson(
            { error: "url query parameter is required" },
            { status: 400 },
          );
        }
        return privateJson({
          siteUrl: DEFAULT_SEARCH_CONSOLE_SITE,
          url,
          result: await inspectSearchConsoleUrl(url),
        });
      }

      case "performance": {
        let options;
        try {
          options = searchConsoleOptions(request.nextUrl.searchParams);
        } catch {
          return privateJson({ error: "Invalid reporting parameters: check dimensions, canonical page URL, paired dates and start_row" }, { status: 400 });
        }
        return privateJson({
          siteUrl: DEFAULT_SEARCH_CONSOLE_SITE,
          filters: options,
          note: "Query rows omit anonymised searches; do not sum them as page totals. Dates use Google's Pacific Time reporting calendar. Pagination does not guarantee every row.",
          result: await querySearchConsolePerformance(options),
        });
      }

      case "overview": {
        const requestedUrls = request.nextUrl.searchParams.getAll("url");
        const urls = requestedUrls.length > 0 ? requestedUrls : DEFAULT_MONITOR_URLS;
        return privateJson(await getSearchConsoleOverview(urls));
      }

      default:
        return privateJson(
          {
            error: "Unsupported action",
            supportedActions: [
              "overview",
              "sites",
              "sitemaps",
              "inspect",
              "performance",
            ],
          },
          { status: 400 },
        );
    }
  } catch {
    return integrationUnavailable();
  }
}

export async function POST(request: NextRequest) {
  const access = await authorize(request, "write");
  if (access.response) return access.response;

  if (!isSearchConsoleConfigured("write")) {
    return privateJson(
      { error: "Google Search Console integration is not configured" },
      { status: 503 },
    );
  }

  const action = request.nextUrl.searchParams.get("action");

  if (action !== "submit-sitemap") {
    return privateJson(
      { error: "Only action=submit-sitemap is supported for POST" },
      { status: 400 },
    );
  }

  try {
    const raw = await request.text();
    let body: unknown = {};
    try {
      if (raw) body = JSON.parse(raw);
    } catch {
      return privateJson({ error: "Invalid sitemap request" }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return privateJson({ error: "Invalid sitemap request" }, { status: 400 });
    }
    const sitemapUrl = "https://www.defencepathshala.in/sitemap.xml";
    if ("sitemapUrl" in body && body.sitemapUrl !== sitemapUrl) {
      return privateJson({ error: "Sitemap URL is not approved" }, { status: 400 });
    }

    await submitSearchConsoleSitemap(sitemapUrl);
    console.info("search_console_sitemap_submission", { actor: access.actor, sitemapUrl });

    return privateJson({
      submitted: true,
      siteUrl: DEFAULT_SEARCH_CONSOLE_SITE,
      sitemapUrl,
      submittedAt: new Date().toISOString(),
    });
  } catch {
    return integrationUnavailable();
  }
}
