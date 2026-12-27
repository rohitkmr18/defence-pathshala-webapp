// Where DP Learn runs. Pure functions of the environment, so they can be unit-tested.
//
// - "staging": the private preview pilot. Needs NEXT_PUBLIC_LEARN_PILOT=1, a non-production
//   deployment and LEARN_STAGING_URL equal to the Supabase URL. Razorpay Test Mode keys only.
// - "live": the real site. Needs NEXT_PUBLIC_LEARN_LIVE=1 (the launch switch). Razorpay live
//   keys only, never on a preview deployment.
// - "off": everything else. Learn pages and endpoints answer 404.

type Env = Record<string, string | undefined>;
export type LearnMode = "off" | "staging" | "live";

/** Client-safe visibility flag for menus and links (NEXT_PUBLIC_* values are inlined at build). */
export const LEARN_ON = (() => {
  try {
    return process.env.NEXT_PUBLIC_LEARN_PILOT === "1" || process.env.NEXT_PUBLIC_LEARN_LIVE === "1";
  } catch {
    return false; // sandboxed test loaders have no process global
  }
})();

export function learnMode(env: Env = process.env): LearnMode {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !env.SUPABASE_SERVICE_ROLE_KEY) return "off";
  if (env.NEXT_PUBLIC_LEARN_LIVE === "1" && env.VERCEL_ENV === "production" && env.LEARN_PRODUCTION_URL === url && env.LEARN_STAGING_URL !== url) return "live";
  if (env.NEXT_PUBLIC_LEARN_PILOT === "1" && env.VERCEL_ENV === "preview" && env.LEARN_STAGING_URL === url && env.LEARN_PRODUCTION_URL && env.LEARN_PRODUCTION_URL !== url) return "staging";
  return "off";
}

/** Pages: shown in staging previews or once the launch switch is on. */
export function learnPagesOn(env: Env = process.env): boolean {
  return learnMode(env) !== "off";
}

/**
 * The environment the shared Razorpay helpers should read for Learn. Learn keys are separate from
 * the wallet's. Staging accepts Test Mode keys only; live accepts live keys only and lets checkout
 * open for everyone (LEARN_LIVE_CHECKOUT_ENABLED=true) or for one canary account first. A stray space
 * or line break around the key secret would still sign in to Razorpay but fail every checkout signature.
 */
export function learnGatewayEnv(mode: LearnMode, env: Env = process.env): NodeJS.ProcessEnv | null {
  if (mode === "staging") {
    const keyId = env.LEARN_TEST_KEY_ID;
    if (!keyId?.startsWith("rzp_test_")) return null;
    return { VERCEL_ENV: env.VERCEL_ENV, RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: env.LEARN_TEST_KEY_SECRET?.trim(), RAZORPAY_WEBHOOK_SECRET: env.LEARN_TEST_WEBHOOK_SECRET } as unknown as NodeJS.ProcessEnv;
  }
  if (mode === "live" && learnMode(env) === "live") {
    const keyId = env.LEARN_LIVE_KEY_ID;
    if (!keyId?.startsWith("rzp_live_")) return null;
    return {
      VERCEL_ENV: env.VERCEL_ENV,
      RAZORPAY_KEY_ID: keyId,
      RAZORPAY_KEY_SECRET: env.LEARN_LIVE_KEY_SECRET?.trim(),
      RAZORPAY_WEBHOOK_SECRET: env.LEARN_LIVE_WEBHOOK_SECRET,
      RAZORPAY_ALLOW_LIVE: "true",
      RAZORPAY_LIVE_CHECKOUT_ENABLED: env.LEARN_LIVE_CHECKOUT_ENABLED,
      RAZORPAY_LIVE_CANARY_USER_ID: env.LEARN_LIVE_CANARY_USER_ID,
    } as unknown as NodeJS.ProcessEnv;
  }
  return null;
}

/** Razorpay events that take access away again. */
export const REFUND_EVENTS = ["refund.processed", "payment.refunded"] as const;

/** Amounts the course checkout charges, in paise: one course, or the Science combo. Matches the catalogue. */
export const LEARN_AMOUNTS: readonly number[] = [19900, 49900];

/** A deduplicated refund receipt. Full payment snapshots never double-count partial receipts. */
export function refundedPayment(body: unknown): { payment: string; receipt: string; amount: number } | null {
  if (!body || typeof body !== "object") return null;
  const b = body as { event?: unknown; payload?: Record<string, { entity?: Record<string, unknown> }> };
  const refund = b.payload?.refund?.entity;
  const payment = b.payload?.payment?.entity;
  const paymentId = (id: unknown): id is string => typeof id === "string" && /^pay_[A-Za-z0-9]+$/.test(id);
  if (b.event === "refund.processed" && refund?.status === "processed" && paymentId(refund.payment_id) &&
      typeof refund.id === "string" && /^rfnd_[A-Za-z0-9]+$/.test(refund.id) &&
      typeof refund.amount === "number" && Number.isSafeInteger(refund.amount) && refund.amount > 0 && refund.amount <= Math.max(...LEARN_AMOUNTS)) {
    return { payment: refund.payment_id, receipt: refund.id, amount: refund.amount };
  }
  if (b.event === "payment.refunded" && paymentId(payment?.id) && payment?.refund_status === "full" &&
      payment.currency === "INR" && typeof payment.amount === "number" && LEARN_AMOUNTS.includes(payment.amount) && payment.amount_refunded === payment.amount) {
    return { payment: payment.id, receipt: "full", amount: payment.amount };
  }
  return null;
}
