import { createClient as admin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { hasSameOrigin } from "@/lib/admin";
const fail = (status: number) => Response.json({ error: true }, { status });
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    process.env.NEXT_PUBLIC_LEARN_PILOT !== "1" ||
    !url ||
    !key ||
    process.env.LEARN_STAGING_URL !== url ||
    process.env.VERCEL_ENV === "production"
  )
    return fail(404);
  if (
    !hasSameOrigin(req) ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail(403);
  const auth = await createClient();
  const {
    data: { user },
    error,
  } = await auth.auth.getUser();
  if (error || !user || user.is_anonymous) return fail(401);
  const body = await req.json().catch(() => null);
  if (
    !body ||
    JSON.stringify(body).length > 8192 ||
    !["list", "outline", "open", "watch", "read", "submit"].includes(
      body.action,
    )
  )
    return fail(400);
  const db = admin(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const result = await db.rpc("dp_pilot", {
    p_user: user.id,
    p_action: body.action,
    p_course: body.course ?? null,
    p_id: body.id ?? null,
    p_data: body.data ?? {},
  });
  if (result.error)
    return fail(
      result.error.code === "42501"
        ? 403
        : result.error.code.startsWith("22")
          ? 400
          : 503,
    );
  if (body.action === "open" && result.data.assets.length) {
    const links = await db.storage
      .from("learn-private")
      .createSignedUrls(result.data.assets, 3600);
    if (links.error || links.data.some((x) => !x.signedUrl)) return fail(503);
    const byPath = new Map(links.data.map((x) => [x.path, x.signedUrl]));
    result.data.assets = result.data.assets.map((p: string) => byPath.get(p));
    if (result.data.assets.some((v: unknown) => !v)) return fail(503);
  }
  return Response.json(result.data, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
