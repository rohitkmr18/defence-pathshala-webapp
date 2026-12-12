import { NextResponse } from "next/server";
import { walletEnabled } from "@/lib/wallet/config";
import { walletRPC } from "@/lib/wallet/server";
import type { Engine } from "@/lib/wallet/validate";

const NO_STORE = { "Cache-Control": "private, no-store" };

/**
 * Entitlement gate for starting a full-mock attempt, shared by the generic and AFCAT engines.
 * Returns null when the learner may start (free mock, admin, owned, or grandfathered) and a ready
 * response otherwise. With the wallet switched off this is a no-op, so production is unchanged.
 * It fails closed: if the wallet is on but cannot answer, no attempt starts.
 */
export async function requireMockAccess(userId: string, engine: Engine, testId: string): Promise<NextResponse | null> {
  if (!walletEnabled()) return null;
  try {
    const access = await walletRPC<string>("dp_wallet_mock_access", { p_user: userId, p_engine: engine, p_test: testId, p_buy: false });
    if (["free", "admin", "owned", "grandfathered"].includes(access)) return null;
    if (access === "locked") {
      return NextResponse.json({
        error: "Unlock this mock with coins to start", code: "wallet_locked",
        wallet: `/dashboard/wallet?unlock=${engine}:${testId}`,
      }, { status: 402, headers: NO_STORE });
    }
  } catch { /* fall through to the closed answer */ }
  return NextResponse.json({ error: "Mock access could not be checked. Try again shortly." }, { status: 503, headers: NO_STORE });
}
