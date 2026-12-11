import { createClient as createAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isWalletProjectAllowed } from "./config";

/** Service-role client for the wallet RPCs. Throws unless the wallet is on and the project is allowed. */
export function walletAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || !isWalletProjectAllowed()) throw Error("Wallet not available");
  return createAdmin(url as string, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, redirect: "error", signal: AbortSignal.timeout(8000) }) },
  });
}

/** The verified signed-in learner, or null. The user id is never taken from the request body. */
export async function walletUser() {
  walletAdmin();
  const auth = await createClient();
  const { data, error } = await auth.auth.getUser();
  return error || !data.user || data.user.is_anonymous ? null : data.user;
}

export async function walletRPC<T = unknown>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await walletAdmin().rpc(name, args);
  if (error) throw Error("Wallet database operation failed");
  return data as T;
}

export async function walletMockPrices(engine: "mock" | "afcat") {
  return walletRPC<{ test_id: string; coin_price: number }[]>("dp_wallet_mock_prices", { p_engine: engine });
}
