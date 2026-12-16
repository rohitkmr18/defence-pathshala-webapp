import type { MockPaperId } from "./papers";

export function ndaGatAvailable(env = process.env) {
  return (isStagingMockPreview(env) && env.DP_NDA_GAT_PREVIEW === "1")
    || (env.VERCEL_ENV === "production" && env.DP_NDA_GAT_PRODUCTION === "1"
      && env.DP_WALLET_ENABLED === "true" && env.DP_WALLET_PRODUCTION_ENABLED === "true"
      && isMockProjectAllowed(env.NEXT_PUBLIC_SUPABASE_URL, env.MOCK_PRODUCTION_ENABLED, env.VERCEL_ENV));
}

export function mockPaperAvailable(paper: MockPaperId, env = process.env) {
  if (paper === "cds-maths") return cdsMathsAvailable(env);
  if (paper === "nda-gat") return ndaGatAvailable(env);
  if (paper === "nda-maths") return ndaMathsAvailable(env);
  return true;
}

// Decides which Supabase project the generic mock engine may talk to. Fails closed.
// Staging is always allowed. Production is allowed ONLY when MOCK_PRODUCTION_ENABLED is exactly
// "true" AND the URL host is the known production project.
export const MOCK_STAGING_PROJECT = "pxfstrzceyxnweeaydvz";
export const MOCK_PRODUCTION_PROJECT = "afhwegrxnvgsqbqadvwr";

export function isStagingMockPreview(env = process.env) {
  return env.VERCEL_ENV === "preview" && env.NEXT_PUBLIC_SUPABASE_URL === `https://${MOCK_STAGING_PROJECT}.supabase.co`;
}

export function isMockProjectAllowed(
  supabaseUrl: string | undefined,
  productionEnabled: string | undefined,
  vercelEnvironment?: string,
  nodeEnvironment?: string,
): boolean {
  if (!supabaseUrl) return false;
  let host: string;
  try {
    const u = new URL(supabaseUrl);
    // Test fixtures only: a loopback service under `next dev`, never on Vercel or a production build.
    if (nodeEnvironment === "development" && !vercelEnvironment && u.protocol === "http:"
      && ["127.0.0.1", "[::1]"].includes(u.hostname)) return true;
    if (u.protocol !== "https:") return false;
    host = u.hostname;
  } catch {
    return false;
  }
  if (host === `${MOCK_STAGING_PROJECT}.supabase.co`) return true;
  return vercelEnvironment !== "preview" && productionEnabled === "true"
    && host === `${MOCK_PRODUCTION_PROJECT}.supabase.co`;
}

/** A paid full mock: do not route to the free engine when the wallet is disabled. */
export function cdsMathsAvailable(env = process.env) {
  if (env.DP_WALLET_ENABLED !== "true") return false;
  if (!isMockProjectAllowed(env.NEXT_PUBLIC_SUPABASE_URL, env.MOCK_PRODUCTION_ENABLED, env.VERCEL_ENV, env.NODE_ENV)) return false;
  const host = new URL(env.NEXT_PUBLIC_SUPABASE_URL!).hostname;
  return host !== `${MOCK_PRODUCTION_PROJECT}.supabase.co` || env.DP_WALLET_PRODUCTION_ENABLED === "true";
}

/** This release is a rehearsal only. Production is never enabled by this switch. */
export function isNdaMathsPreview(env = process.env) {
  return isStagingMockPreview(env) && env.DP_NDA_MATHS_PREVIEW === "1";
}

/** NDA activation is independently gated; the staging switch does not authorize production. */
export function ndaMathsAvailable(env = process.env) {
  return isNdaMathsPreview(env) || (env.VERCEL_ENV === "production" && env.DP_NDA_MATHS_PRODUCTION === "1" &&
    env.DP_WALLET_ENABLED === "true" && env.DP_WALLET_PRODUCTION_ENABLED === "true" &&
    isMockProjectAllowed(env.NEXT_PUBLIC_SUPABASE_URL, env.MOCK_PRODUCTION_ENABLED, env.VERCEL_ENV));
}
