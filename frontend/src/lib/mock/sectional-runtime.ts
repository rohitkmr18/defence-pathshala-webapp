import { MOCK_PRODUCTION_PROJECT, isStagingMockPreview } from "@/lib/mock/project-guard";
import { isWalletProjectAllowed } from "@/lib/wallet/config";
import { isUuid } from "@/lib/wallet/validate";

const PLAYABLE_PREVIEW = "dp-sec-20261211-playable";
type Env = NodeJS.ProcessEnv;

/** Production requires a separately sealed release and explicit opt-in. Staging keeps its own QA mode. */
export function sectionalRuntime(env: Env = process.env) {
  const release = env.DP_SECTIONALS_RELEASE_ID;
  if (!release || !/^[a-z0-9][a-z0-9-]{2,70}$/.test(release) || !isWalletProjectAllowed(env)) return null;
  if (isStagingMockPreview(env) && env.DP_SECTIONALS_PREVIEW === "1" && !release.startsWith("dp-sec-prod-")) {
    return { release, mode: "preview" as const, attemptUI: env.DP_SECTIONALS_ATTEMPT_UI === "1",
      learnerPreview: env.DP_SECTIONALS_LEARNER_PREVIEW === "1", startRpc: release === PLAYABLE_PREVIEW ? "dp_sectional_preview_start" : "dp_sectional_start" };
  }
  if (env.VERCEL_ENV === "production" && env.NEXT_PUBLIC_SUPABASE_URL === `https://${MOCK_PRODUCTION_PROJECT}.supabase.co` &&
      env.DP_SECTIONALS_PRODUCTION === "1" && env.DP_SECTIONALS_ATTEMPT_UI === "1" &&
      /^dp-sec-prod-[a-z0-9][a-z0-9-]{0,55}$/.test(release)) {
    return { release, mode: "production" as const, attemptUI: true, learnerPreview: false, startRpc: "dp_sectional_start" };
  }
  return null;
}

export function sectionalAttemptsAllowed(userId: string, env: Env = process.env) {
  if (!isUuid(userId)) return false;
  const runtime = sectionalRuntime(env);
  if (!runtime?.attemptUI) return false;
  if (runtime.mode === "production") return true;
  const allow = (env.DP_SECTIONALS_QA_USER_IDS ?? "").split(",").map(id=>id.trim()).filter(Boolean);
  return allow.length > 0 && allow.every(isUuid) && allow.includes(userId);
}
