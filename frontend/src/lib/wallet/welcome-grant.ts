import { isWalletProjectAllowed, walletEnabled, walletWelcomeClaimEnabled } from "@/lib/wallet/config";
import { walletRPC } from "@/lib/wallet/server";

type Rpc = <T>(name: string, args: Record<string, unknown>) => Promise<T>;

/**
 * Give the one-time welcome coins the moment a learner finishes setup, so nobody has to find the
 * Wallet claim button first. It reuses dp_wallet_claim_signup, which keeps every guard: wallet on,
 * onboarding complete, email confirmed, one grant per email and never twice per account.
 * Best effort: a wallet problem never fails setup, and the Wallet claim button stays as the fallback.
 * Returns the coins granted now, or null when nothing was granted in this call.
 */
export async function grantWelcomeCoins(
  userId: string,
  rpc: Rpc = walletRPC,
  env: NodeJS.ProcessEnv = process.env,
): Promise<{ coins: number } | null> {
  if (!walletEnabled(env) || !walletWelcomeClaimEnabled(env) || !isWalletProjectAllowed(env)) return null;
  try {
    if ((await rpc<string>("dp_wallet_claim_signup", { p_user: userId })) !== "claimed") return null;
  } catch { return null; }
  let coins = 0;
  try {
    const snapshot = await rpc<{ signup_bonus_coins?: unknown } | null>("dp_wallet_snapshot", { p_user: userId });
    const bonus = snapshot?.signup_bonus_coins;
    if (typeof bonus === "number" && Number.isSafeInteger(bonus) && bonus > 0) coins = bonus;
  } catch { /* The grant happened; only the number for the notice is missing. */ }
  return { coins };
}
