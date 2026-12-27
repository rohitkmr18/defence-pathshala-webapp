import { createHmac, timingSafeEqual } from "node:crypto";
import { loopbackDevOrigin } from "./config";

type Env = NodeJS.ProcessEnv;
type Dict = Record<string, unknown>;
export type PaymentEvidence = { order: string; payment: string; amount: number; currency: "INR" };

export const orderId = (x: unknown): x is string => typeof x === "string" && /^order_[a-z0-9]{1,80}$/i.test(x);
export const paymentId = (x: unknown): x is string => typeof x === "string" && /^pay_[a-z0-9]{1,80}$/i.test(x);
export const object = (x: unknown): Dict | null => x != null && typeof x === "object" && !Array.isArray(x) ? x as Dict : null;

export function signatureOK(secret: string, raw: string | Buffer, signature: unknown) {
  return typeof signature === "string" && /^[0-9a-f]{64}$/i.test(signature) &&
    timingSafeEqual(createHmac("sha256", secret).update(raw).digest(), Buffer.from(signature, "hex"));
}

/** Only a fully captured, unrefunded INR payment counts as evidence. */
function captured(x: unknown): PaymentEvidence | null {
  const p = object(x);
  return p && orderId(p.order_id) && paymentId(p.id) && typeof p.amount === "number" &&
    Number.isSafeInteger(p.amount) && p.amount > 0 && p.currency === "INR" && p.captured === true &&
    p.status === "captured" && p.amount_refunded === 0
    ? { order: p.order_id, payment: p.id, amount: p.amount, currency: "INR" } : null;
}

export type RazorpayConfig = { origin: string; keyId: string; keySecret: string; webhookSecret: string };

/**
 * Reads RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET / RAZORPAY_WEBHOOK_SECRET (Vercel environment
 * variables, never git). Preview deployments accept Test Mode keys only. Other deployments require
 * RAZORPAY_ALLOW_LIVE=true for live keys. RAZORPAY_API_ORIGIN is for a loopback fixture under `next dev`.
 */
export function razorpayConfig(env: Env = process.env): RazorpayConfig | null {
  // Stray white space in the stored secret would make every checkout signature fail.
  const keyId = env.RAZORPAY_KEY_ID, keySecret = env.RAZORPAY_KEY_SECRET?.trim(), webhookSecret = env.RAZORPAY_WEBHOOK_SECRET;
  if (!keyId || !keySecret || !webhookSecret || !/^rzp_(test|live)_[A-Za-z0-9]{6,40}$/.test(keyId)) return null;
  if (keyId.startsWith("rzp_live_") && (env.VERCEL_ENV === "preview" || env.RAZORPAY_ALLOW_LIVE !== "true")) return null;
  const origin = env.RAZORPAY_API_ORIGIN ? loopbackDevOrigin(env.RAZORPAY_API_ORIGIN, env) : "https://api.razorpay.com";
  return origin ? { origin, keyId, keySecret, webhookSecret } : null;
}

/** Live order creation is separately gated so signed webhook delivery and
 * reconciliation can stay active during a founder-only canary or a recharge pause. */
export function razorpayCheckoutConfig(userId: string, env: Env = process.env): RazorpayConfig | null {
  const cfg = razorpayConfig(env);
  if (!cfg || !cfg.keyId.startsWith("rzp_live_")) return cfg;
  if (env.RAZORPAY_LIVE_CHECKOUT_ENABLED === "true") return cfg;
  const canary = env.RAZORPAY_LIVE_CANARY_USER_ID;
  return canary && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(canary) &&
    canary === userId ? cfg : null;
}

export function razorpay(cfg: RazorpayConfig, request: typeof fetch = fetch) {
  const auth = "Basic " + Buffer.from(cfg.keyId + ":" + cfg.keySecret).toString("base64");
  async function api(path: string, options: RequestInit = {}) {
    const r = await request(cfg.origin + path, {
      ...options, headers: { Authorization: auth, "Content-Type": "application/json" },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw Error("Payment provider request failed");
    return object(await r.json());
  }
  return {
    keyId: cfg.keyId,
    async create(amount: number, receipt: string) {
      const o = await api("/v1/orders", { method: "POST", body: JSON.stringify({ amount, currency: "INR", receipt }) });
      if (!o || !orderId(o.id) || o.amount !== amount || o.currency !== "INR") throw Error("Unexpected order response");
      return { order: o.id, amount, currency: "INR" as const };
    },
    /** Checkout callback: check the signature, then refetch the payment; never trust the browser. */
    async verify(order: string, payment: string, signature: unknown) {
      if (!orderId(order) || !paymentId(payment) || !signatureOK(cfg.keySecret, order + "|" + payment, signature)) return null;
      const result = captured(await api("/v1/payments/" + payment));
      return result?.order === order && result.payment === payment ? result : null;
    },
    /** Operator reconciliation: the captured payment Razorpay holds for an order, or null. Never trusts the caller. */
    async capturedForOrder(order: string) {
      if (!orderId(order)) return null;
      const list = await api("/v1/orders/" + order + "/payments");
      const items = Array.isArray(list?.items) ? list.items : [];
      for (const item of items) {
        const result = captured(item);
        if (result?.order === order) return result;
      }
      return null;
    },
    /** Signed webhook: the signature covers the exact raw body. */
    readWebhook(raw: Buffer, signature: unknown): PaymentEvidence | "ignored" | null {
      if (!signatureOK(cfg.webhookSecret, raw, signature)) return null;
      try {
        const item = object(JSON.parse(raw.toString("utf8")));
        if (!item || typeof item.event !== "string") return null;
        if (item.event !== "payment.captured") return "ignored";
        return captured(object(object(item.payload)?.payment)?.entity);
      } catch { return null; }
    },
  };
}
