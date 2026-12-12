import { createHmac, timingSafeEqual } from "node:crypto";

const PUBLIC_RECEIVER = "https://www.defencepathshala.in/api/wallet/webhook";
const MAX_BYTES = 256_000;
const ORDER = /^order_[a-z0-9]{1,80}$/i, PAYMENT = /^pay_[a-z0-9]{1,80}$/i;
const SIGNATURE = /^[a-f0-9]{64}$/i;
const accepted = new Set(["credited", "already_credited", "ignored", "mismatch"]);
const end = (response, code) => { response.setHeader("cache-control", "no-store"); response.statusCode = code; response.end(); };

export function classify(raw, signature, secret) {
  if (typeof signature !== "string" || !SIGNATURE.test(signature)) return 401;
  const computed = createHmac("sha256", secret).update(raw).digest();
  if (!timingSafeEqual(computed, Buffer.from(signature, "hex"))) return 401;
  let event;
  try { event = JSON.parse(raw.toString("utf8")); } catch { return 400; }
  if (!event || typeof event.event !== "string") return 400;
  if (event.event !== "payment.captured") return 204;
  const p = event.payload?.payment?.entity;
  if (!p || !ORDER.test(typeof p.order_id === "string" ? p.order_id : "") ||
      !PAYMENT.test(typeof p.id === "string" ? p.id : "") ||
      !Number.isSafeInteger(p.amount) || p.amount < 1 || p.currency !== "INR" ||
      p.captured !== true || p.status !== "captured" || p.amount_refunded !== 0) return 204;
  return 200;
}

export function makeHandler(upstream = fetch, env = process.env) {
  return async function handler(req, res) {
    if (req.method !== "POST") return end(res, 405);
    const signature = req.headers["x-razorpay-signature"];
    if (typeof signature !== "string" || !SIGNATURE.test(signature)) return end(res, 401);
    const secret = env.DP_RAZORPAY_RELAY_SECRET;
    if (!secret || env.VERCEL_ENV === "preview") return end(res, 503);
    try {
      let size = 0;
      const parts = [];
      for await (const chunk of req) {
        const bytes = Buffer.from(chunk);
        size += bytes.length;
        if (size > MAX_BYTES) return end(res, 413);
        parts.push(bytes);
      }
      const raw = Buffer.concat(parts, size);
      const verdict = classify(raw, signature, secret);
      if (verdict !== 200) return end(res, verdict);
      const response = await upstream(PUBLIC_RECEIVER, {
        method: "POST", body: raw, redirect: "manual", cache: "no-store",
        headers: { "Content-Type": "application/json", "X-Razorpay-Signature": signature },
        signal: AbortSignal.timeout(8000),
      });
      if (response.status !== 200 || !response.headers.get("content-type")?.includes("application/json")) return end(res, 502);
      const result = (await response.json())?.result;
      // Non-terminal responses, including a temporarily disabled wallet, must cause Razorpay to retry.
      return end(res, accepted.has(result) ? 204 : 502);
    } catch { return end(res, 502); }
  };
}

export default makeHandler();
