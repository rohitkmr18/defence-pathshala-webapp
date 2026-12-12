import { NextResponse } from "next/server";
import { checkIsAdmin, hasSameOrigin } from "@/lib/admin";

const privateResponse = { "Cache-Control": "no-store" };

export async function proxyDatasetRequest(request: Request, operation: "sync-dataset" | "sync-stats") {
  const isWrite = operation === "sync-dataset";
  if (isWrite && !hasSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403, headers: privateResponse });
  }
  const access = await checkIsAdmin();
  if (!access.isAdmin) {
    return NextResponse.json({ error: "Admin authorization required" }, {
      status: access.user ? 403 : 401,
      headers: privateResponse,
    });
  }

  const base = process.env.BACKEND_URL || (process.env.NODE_ENV === "production" ? null : "http://127.0.0.1:8000");
  if (!base) {
    return NextResponse.json({ error: "Dataset backend is unavailable" }, { status: 503, headers: privateResponse });
  }
  try {
    const target = new URL(`/admin/${operation}`, base);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
    if (target.username || target.password ||
        (target.protocol !== "https:" && !(local && target.protocol === "http:"))) {
      return NextResponse.json({ error: "Dataset backend is unavailable" }, { status: 503, headers: privateResponse });
    }
    const query = new URL(request.url).searchParams;
    for (const name of isWrite ? ["sheet_id", "worksheet_name", "dry_run"] : ["sheet_id", "worksheet_name"]) {
      const value = query.get(name);
      if (value !== null) target.searchParams.set(name, value);
    }

    const response = await fetch(target, {
      method: isWrite ? "POST" : "GET",
      headers: { Authorization: `Bearer ${access.accessToken}`, Accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(isWrite ? 60_000 : 30_000),
    });
    const data: unknown = await response.json();
    return NextResponse.json(data, { status: response.status, headers: privateResponse });
  } catch {
    return NextResponse.json({ error: "Dataset backend is unavailable" }, { status: 502, headers: privateResponse });
  }
}
