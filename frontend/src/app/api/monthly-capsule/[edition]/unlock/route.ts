import { NextResponse } from "next/server";
import { capsuleAccess, gatedCapsule } from "@/lib/wallet/capsule";
import { walletUser } from "@/lib/wallet/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "private, no-store" };
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });
const sameOrigin = (req: Request) => {
  const origin = req.headers.get("origin"), site = req.headers.get("sec-fetch-site");
  return origin === new URL(req.url).origin && (!site || site === "same-origin");
};

/** Spends the capsule's coins once, atomically in the database (idempotent: an owner is never charged twice). */
export async function POST(req: Request, context: { params: Promise<{ edition: string }> }) {
  const capsule = gatedCapsule((await context.params).edition);
  if (!capsule) return reply({ error: "Not found" }, 404);
  if (!sameOrigin(req)) return reply({ error: "Invalid origin" }, 403);
  try {
    const user = await walletUser();
    if (!user) return reply({ error: "Sign in required" }, 401);
    const result = await capsuleAccess(user.id, capsule, true);
    if (result === "unlocked") return reply({ result: "unlocked" });
    if (result === "insufficient") return reply({ result: "insufficient", coins: capsule.unlock.coins }, 409);
    return reply({ error: "Unlock is not available yet" }, 503);
  } catch {
    return reply({ error: "Unlock could not be completed" }, 503);
  }
}
