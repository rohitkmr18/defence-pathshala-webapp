import { readFile } from "node:fs/promises";
import { checkIsAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

// Local founder review only. Never bundle paid material into a deployment.
export async function GET() {
  const file = process.env.DP_LOCAL_PILOT_HTML;
  if (
    process.env.NODE_ENV !== "development" ||
    !file ||
    !(await checkIsAdmin()).isAdmin
  ) {
    return new Response(null, { status: 404 });
  }
  return new Response(await readFile(file), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
      "Content-Security-Policy":
        "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    },
  });
}
