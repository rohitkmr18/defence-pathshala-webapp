import { trackLearningEvent } from "@/lib/learning-events";

const supportedExams: ReadonlySet<string> = new Set(["CDS", "NDA", "CAPF", "AFCAT"]);

function safelyTrack(
  name: string,
  context: Record<string, string | number | boolean>,
  once?: string,
): void {
  // A measurement failure must never block navigation, answer saving, or checkout.
  try { trackLearningEvent(name, context, once); } catch { /* Best-effort telemetry. */ }
}

export function recordSectionalStage(
  stage: "start" | "submit" | "debrief_view",
  info: { exam: string; count: number; attemptId: string; runNumber?: number; charged?: number },
): void {
  if (!supportedExams.has(info.exam) || (info.count !== 25 && info.count !== 50)) return;
  if (stage === "start" ? info.charged !== (info.count === 25 ? 10 : 15) : info.runNumber !== 1) return;
  // The attempt ID is only an in-browser dedupe key. Never include it in the analytics payload.
  safelyTrack(`sectional_${stage}`, { exam: info.exam, question_count: info.count }, info.attemptId);
}

export function recordWelcomeCoins(result: unknown): void {
  // The server emits "claimed" only after the one-time grant, not for already-claimed responses.
  if (result === "claimed") safelyTrack("wallet_welcome_claim", {});
}

export function recordRechargeCheckout(amountPaise: number, order: unknown): void {
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0 || typeof order !== "string" || !order) return;
  // Checkout opens are not a purchase. The private order ID is used only for local dedupe.
  safelyTrack("wallet_recharge_begin_checkout", { currency: "INR", amount_paise: amountPaise }, order);
}

export type RechargeStage =
  | "pack_selected" | "script_unavailable" | "order_unavailable" | "launch_error"
  | "dismissed" | "payment_failed" | "verification_pending" | "verified";

export function recordRechargeStage(
  stage: RechargeStage, amountPaise: number, contextual: boolean,
): void {
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) return;
  safelyTrack(`wallet_recharge_${stage}`, {
    currency: "INR", amount_paise: amountPaise, contextual,
  });
}
