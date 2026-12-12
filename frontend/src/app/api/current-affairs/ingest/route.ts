import { NextResponse } from "next/server";
import { checkIsAdmin, hasSameOrigin } from "@/lib/admin";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { validateEditorialEdition } from "@/lib/current-affairs/editorial-validation";

export async function POST(req: Request) {
  if (!hasSameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const access = await checkIsAdmin();
  if (!access.isAdmin) {
    return NextResponse.json({ error: "Admin authorization required" }, { status: access.user ? 403 : 401 });
  }
  const payload: unknown = await req.json().catch(() => null);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  try { validateEditorialEdition(payload); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid editorial" }, { status: 422 }); }
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!serviceKey || !url) {
    return NextResponse.json({ error: "Atomic publishing is not configured" }, { status: 503 });
  }
  const service = createServiceClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // One RPC = one Postgres transaction. No upserts or compensating deletes.
  const { data, error: publishError } = await service.rpc(
    "publish_current_affairs_edition_atomic", { payload },
  );
  if (publishError) {
    // Avoid exposing internal database details to the client.
    const conflict = publishError.code === "23505";
    return NextResponse.json(
      { error: conflict ? "Edition or story already exists" : "Atomic publication rejected" },
      { status: conflict ? 409 : 422 },
    );
  }
  console.info("current_affairs_human_publication", { actorId: access.user.id, postId: data });
  return NextResponse.json({ success: true, postId: data });
}
