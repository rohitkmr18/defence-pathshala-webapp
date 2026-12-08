import { createHmac, timingSafeEqual } from "node:crypto";
import { loopbackOrigin } from "./local-config";
export type PaymentEvidence = { order: string; payment: string; amount: number; currency: "INR" };
export const orderId = (x: unknown): x is string => typeof x === "string" && /^order_[a-z0-9]{1,80}$/i.test(x);
export const paymentId = (x: unknown): x is string => typeof x === "string" && /^pay_[a-z0-9]{1,80}$/i.test(x);

export function signatureOK(secret: string, raw: string | Buffer, signature: unknown) {
  return typeof signature === "string" && /^[0-9a-f]{64}$/i.test(signature) &&
    timingSafeEqual(createHmac("sha256", secret).update(raw).digest(), Buffer.from(signature, "hex"));
}
type Dict = Record<string, unknown>;
export const object = (x: unknown): Dict | null => x != null && typeof x === "object" && !Array.isArray(x) ? x as Dict : null;
function captured(x: unknown): PaymentEvidence | null {
  const p = object(x);
  return p && orderId(p.order_id) && paymentId(p.id) && typeof p.amount === "number" &&
    Number.isSafeInteger(p.amount) && p.amount > 0 && p.currency === "INR" && p.captured === true &&
    p.status === "captured" && p.amount_refunded === 0
    ? { order: p.order_id, payment: p.id, amount: p.amount, currency: "INR" } : null;
}

/** Only sends to an explicit loopback synthetic service. No account key is accepted. */
export function localRazorpay(env = process.env, request: typeof fetch = fetch) {
  const origin = loopbackOrigin(env.DP_WALLET_GATEWAY_ORIGIN);
  const key = env.DP_WALLET_FIXTURE_KEY_ID;
  const secret = env.DP_WALLET_FIXTURE_KEY_SECRET;
  const hook = env.DP_WALLET_FIXTURE_WEBHOOK_SECRET;
  if (!origin || key !== "rzp_test_dp_fixture" || secret !== "dp_wallet_fixture_checkout" ||
    hook !== "dp_wallet_fixture_webhook") throw Error("Wallet payment fixture is not configured");
  const auth = "Basic " + Buffer.from(key + ":" + secret).toString("base64");
  async function api(path: string, options: RequestInit = {}) {
    const r = await request(origin + path, {
      ...options, headers: { Authorization: auth, "Content-Type": "application/json" },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(3500),
    });
    if (!r.ok) throw Error("Wallet payment fixture request failed");
    return object(await r.json());
  }
  return {
    async create(amount: number, receipt: string) {
      const o = await api("/v1/orders", { method: "POST", body: JSON.stringify({ amount, currency: "INR", receipt }) });
      if (!o || !orderId(o.id) || o.amount !== amount || o.currency !== "INR" || o.receipt !== receipt) throw Error("Unexpected order response");
      return { order: o.id, amount, currency: "INR" as const };
    },
    async verify(order: string, payment: string, signature: unknown) {
      if (!orderId(order) || !paymentId(payment) || !signatureOK(secret, order + "|" + payment, signature)) return null;
      const result = captured(await api("/v1/payments/" + payment));
      return result?.order === order && result.payment === payment ? result : null;
    },
    readWebhook(raw: Buffer, signature: unknown): PaymentEvidence | "ignored" | null {
      if (!signatureOK(hook, raw, signature)) return null;
      try {
        const item = object(JSON.parse(raw.toString("utf8")));
        if (!item || typeof item.event !== "string") return null;
        if (item.event !== "payment.captured") return "ignored";
        return captured(object(object(item.payload)?.payment)?.entity);
      } catch { return null; }
    },
  };
}
