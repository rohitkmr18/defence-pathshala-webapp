// Only server components and API handlers should import this module.
export type CapfP2Rollout = "off" | "staging" | "canary" | "public";

export function capfP2Rollout(env: NodeJS.ProcessEnv = process.env): CapfP2Rollout {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  // Never fall back to a different provider or its billing account on launch.
  if (!url || !env.SUPABASE_SERVICE_ROLE_KEY || !env.GEMINI_API_KEY) return "off";
  if (
    env.VERCEL_ENV === "preview" && env.CAPF_P2_ROLLOUT === "staging" &&
    env.CAPF_P2_STAGING_URL === url && env.CAPF_P2_PRODUCTION_URL && env.CAPF_P2_PRODUCTION_URL !== url
  ) return "staging";
  if (env.VERCEL_ENV !== "production" || env.CAPF_P2_PRODUCTION_URL !== url || env.CAPF_P2_STAGING_URL === url) return "off";
  if (env.CAPF_P2_ROLLOUT === "canary" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(env.CAPF_P2_CANARY_USER_ID ?? "")) return "canary";
  if (env.CAPF_P2_ROLLOUT === "public" && env.CAPF_P2_BUDGET_VERIFIED === "1" && env.CAPF_P2_PRIVACY_VERIFIED === "1") return "public";
  return "off";
}

export function capfP2Allowed(mode: CapfP2Rollout, user: { id: string; is_anonymous?: boolean } | null, env: NodeJS.ProcessEnv = process.env) {
  return Boolean(user && !user.is_anonymous &&
    (mode === "staging" || mode === "public" || (mode === "canary" && user.id === env.CAPF_P2_CANARY_USER_ID)));
}
