import { MOCK_PRODUCTION_PROJECT, MOCK_STAGING_PROJECT } from "@/lib/mock/project-guard";

type Env = NodeJS.ProcessEnv;

/** Master switch. Off unless the operator sets DP_WALLET_ENABLED=true; the database has its own flag. */
export const walletEnabled = (env: Env = process.env) => env.DP_WALLET_ENABLED === "true";

/** Keep the real signup grant off during a recharge-only rehearsal, independently of checkout. */
export const walletWelcomeClaimEnabled = (env: Env = process.env) => env.DP_WALLET_WELCOME_CLAIMS_DISABLED !== "true";

/** A synthetic loopback service is only honoured by `next dev` outside Vercel (tests), never hosted. */
export function loopbackDevOrigin(value: string | undefined, env: Env = process.env): string | null {
  if (!value || env.NODE_ENV !== "development" || env.VERCEL || env.VERCEL_ENV) return null;
  try {
    const u = new URL(value);
    if (u.protocol !== "http:" || !["127.0.0.1", "[::1]"].includes(u.hostname) || !u.port ||
      u.username || u.password || u.pathname !== "/" || u.search || u.hash) return null;
    return u.origin;
  } catch { return null; }
}

/**
 * Which Supabase project the wallet may use. Fails closed, mirroring the mock engine:
 * staging whenever the wallet is enabled; production only with DP_WALLET_PRODUCTION_ENABLED=true
 * and never on a Vercel preview deployment.
 */
export function isWalletProjectAllowed(env: Env = process.env): boolean {
  if (!walletEnabled(env)) return false;
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  if (loopbackDevOrigin(url, env)) return true;
  if (!url) return false;
  let host: string;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    host = u.hostname;
  } catch { return false; }
  if (host === `${MOCK_STAGING_PROJECT}.supabase.co`) return true;
  return env.VERCEL_ENV !== "preview" && env.DP_WALLET_PRODUCTION_ENABLED === "true" &&
    host === `${MOCK_PRODUCTION_PROJECT}.supabase.co`;
}
