import { createClient as createAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { localWalletEnabled, loopbackOrigin } from "@/lib/wallet/local-config";

export function walletAdmin() {
  if (!localWalletEnabled() || process.env.SUPABASE_SERVICE_ROLE_KEY !== "synthetic-wallet-service" ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== "synthetic-wallet-anon") throw Error("Wallet not available");
  return createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false }, global: {
      fetch: (url, opts) => fetch(url, { ...opts, redirect: "error", signal: AbortSignal.timeout(4500) }),
    } });
}

export async function walletUser() {
  walletAdmin();
  const auth = await createClient();
  const { data, error } = await auth.auth.getUser();
  return error ? null : (data.user ?? null);
}

export function walletSameOrigin(req: Request) {
  const origin = loopbackOrigin(process.env.DP_WALLET_APP_ORIGIN);
  return origin !== null && req.headers.get("origin") === origin && req.headers.get("host") === new URL(origin).host;
}

export async function walletRPC(name: string, args: Record<string, unknown>) {
  const { data, error } = await walletAdmin().rpc(name, args);
  if (error) throw Error("Wallet database operation failed");
  return data;
}
