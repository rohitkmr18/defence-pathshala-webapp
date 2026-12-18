import { walletEnabled } from "@/lib/wallet/config";
import { walletRPC } from "@/lib/wallet/server";
import { getMonthlyCapsule, type CapsuleUnlock, type MonthlyCapsule } from "@/lib/monthly-capsules";

export type GatedCapsule = MonthlyCapsule & { unlock: CapsuleUnlock };
export type CapsuleAccess = "unlocked" | "locked" | "unavailable";

/** The coin-gated capsule for an edition, or null for unknown or free editions. */
export function gatedCapsule(edition: string): GatedCapsule | null {
  const capsule = getMonthlyCapsule(edition);
  return capsule?.unlock ? (capsule as GatedCapsule) : null;
}

/**
 * Entitlement check for a gated capsule. Fails closed: with the wallet off, the product row missing
 * (database result "free" before the capsule-product migration) or any error, the answer is "unavailable"
 * and locked pages are never served.
 */
export async function capsuleAccess(userId: string, capsule: GatedCapsule, buy = false): Promise<CapsuleAccess | "insufficient"> {
  if (!walletEnabled()) return "unavailable";
  try {
    const result = await walletRPC<string>("dp_wallet_mock_access", {
      p_user: userId, p_engine: "capsule", p_test: capsule.unlock.productId, p_buy: buy,
    });
    if (["admin", "owned", "grandfathered", "purchased"].includes(result)) return "unlocked";
    if (result === "locked") return "locked";
    if (result === "insufficient") return "insufficient";
  } catch { /* fall through to the closed answer */ }
  return "unavailable";
}
