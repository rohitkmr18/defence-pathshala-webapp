import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { capsuleAccess, gatedCapsule } from "@/lib/wallet/capsule";
import { walletUser } from "@/lib/wallet/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "private, no-store" };
const deny = (status: number, error: string) => NextResponse.json({ error }, { status, headers: NO_STORE });

/**
 * Locked capsule pages. The files sit in /private (never in /public) and are streamed only to a signed-in
 * learner who owns the capsule (or an admin). Free preview pages are public static files and are not served here.
 */
export async function GET(_req: Request, context: { params: Promise<{ edition: string; file: string }> }) {
  const { edition, file } = await context.params;
  const capsule = gatedCapsule(edition);
  const match = /^page-(\d{2})\.webp$/.exec(file);
  if (!capsule || !match) return deny(404, "Not found");
  const page = Number(match[1]);
  if (page <= capsule.unlock.freePages || page > capsule.pageCount) return deny(404, "Not found");
  try {
    const user = await walletUser();
    if (!user) return deny(401, "Sign in required");
    if ((await capsuleAccess(user.id, capsule)) !== "unlocked") return deny(402, "Unlock this capsule to read this page");
    const bytes = await readFile(path.join(process.cwd(), "private", "monthly-capsule", capsule.edition, file));
    return new NextResponse(new Uint8Array(bytes), {
      headers: { ...NO_STORE, "Content-Type": "image/webp", "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return deny(503, "Page unavailable");
  }
}
