import { NextResponse } from "next/server";
import { capsuleAccess, gatedCapsule } from "@/lib/wallet/capsule";
import { walletRPC, walletUser } from "@/lib/wallet/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "private, no-store" };
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });

/** What this visitor may do with a coin-gated capsule: signed_out | locked | unlocked | unavailable. */
export async function GET(_req: Request, context: { params: Promise<{ edition: string }> }) {
  const capsule = gatedCapsule((await context.params).edition);
  if (!capsule) return reply({ error: "Not found" }, 404);
  const base = { coins: capsule.unlock.coins, freePages: capsule.unlock.freePages };
  try {
    const user = await walletUser();
    if (!user) return reply({ ...base, state: "signed_out" });
    const access = await capsuleAccess(user.id, capsule);
    if (access !== "locked") return reply({ ...base, state: access === "unlocked" ? "unlocked" : "unavailable" });
    const snapshot = await walletRPC<{ balance?: { purchased?: number; promotional?: number } } | null>("dp_wallet_snapshot", { p_user: user.id });
    const balance = (snapshot?.balance?.purchased ?? 0) + (snapshot?.balance?.promotional ?? 0);
    return reply({ ...base, state: "locked", balance });
  } catch {
    return reply({ ...base, state: "unavailable" });
  }
}
