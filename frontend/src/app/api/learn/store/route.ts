import { randomUUID } from "node:crypto";
import { createClient as admin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { hasSameOrigin } from "@/lib/admin";
import {
  razorpayCheckoutConfig,
  razorpayConfig,
  razorpay,
  signatureOK,
  object,
  orderId,
  paymentId,
  type PaymentEvidence,
} from "@/lib/wallet/razorpay";
import { checkoutPrefill } from "@/lib/wallet/checkout-prefill";
import { isCourseSku, isStoreAmount, isStoreSku, storePrice } from "@/lib/learn/catalogue";
import { confirmPayment } from "@/lib/learn/confirm-payment";
import { learnGatewayEnv, learnMode, refundedPayment } from "@/lib/learn/mode";
const send = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (status: number) => send({ error: true }, status);
function setup() {
  const mode = learnMode();
  if (mode === "off") return null;
  const db = admin(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const gatewayEnv = learnGatewayEnv(mode);
  const cfg = gatewayEnv ? razorpayConfig(gatewayEnv) : null;
  return { mode, db, gatewayEnv, cfg, gateway: cfg ? razorpay(cfg) : null };
}

/**
 * Daily reconciliation (Vercel cron, Authorization: Bearer CRON_SECRET): confirms orders whose
 * payment was captured at Razorpay but whose webhook and callback both went missing.
 */
export async function GET(req: Request) {
  const s = setup();
  const secret = process.env.CRON_SECRET;
  if (!s) return fail(404);
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return fail(401);
  if (!s.gateway) return send({ checked: 0, confirmed: 0 });
  const { data: orders, error } = await s.db.rpc("dp_learn_ops", { p_action: "pending" });
  if (error) return fail(503);
  let confirmed = 0;
  for (const order of (orders ?? []) as string[]) {
    const proof = await s.gateway.capturedForOrder(order).catch(() => null);
    if (!proof || !isStoreAmount(proof.amount) || proof.currency !== "INR") continue;
    const { error: e } = await s.db.rpc("dp_learn_store", { p_action: "capture", p_user: null, p_order: proof.order, p_payment: proof.payment, p_amount: proof.amount });
    if (!e) confirmed++;
  }
  return send({ checked: (orders ?? []).length, confirmed });
}

export async function POST(req: Request) {
  const s = setup();
  if (!s) return fail(404);
  const { db, gateway, cfg, gatewayEnv } = s;
  async function rpc(action: string, args: Record<string, unknown>) {
    const { data, error } = await db.rpc("dp_learn_store", {
      p_action: action,
      ...args,
    });
    if (error) throw Error(error.code);
    return data;
  }
  async function capture(e: PaymentEvidence, u: string | null) {
    // The database also refuses an amount that is not this order's own.
    if (!isStoreAmount(e.amount) || e.currency !== "INR") return fail(400);
    return send(
      await rpc("capture", {
        p_user: u,
        p_order: e.order,
        p_payment: e.payment,
        p_amount: e.amount,
      }),
    );
  }
  try {
    if (Number(req.headers.get("content-length")) > 65536) return fail(413);
    if (new URL(req.url).searchParams.get("event") === "razorpay") {
      if (!gateway) return fail(404);
      const raw = Buffer.from(await req.arrayBuffer());
      if (raw.length > 65536) return fail(413);
      const signature = req.headers.get("x-razorpay-signature");
      // A processed refund takes the course away again.
      if (cfg && signatureOK(cfg.webhookSecret, raw, signature)) {
        const refunded = refundedPayment(JSON.parse(raw.toString("utf8") || "null"));
        if (refunded) {
          const { error: e } = await db.rpc("dp_learn_ops", { p_action: "refund", p_payment: refunded.payment, p_receipt: refunded.receipt, p_amount: refunded.amount });
          return e ? fail(503) : send({ refunded: true });
        }
      }
      const ev = gateway.readWebhook(raw, signature);
      if (!ev) return fail(400);
      if (ev === "ignored") return send({ ignored: true });
      const proof = await gateway.capturedForOrder(ev.order);
      if (!proof || proof.payment !== ev.payment) return fail(409);
      return await capture(proof, null);
    }
    if (
      !hasSameOrigin(req) ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      return fail(403);
    const b = object(await req.json().catch(() => null));
    if (!b) return fail(400);
    const { action, sku, kind } = b;
    if (
      action === "sample" &&
      isCourseSku(sku) &&
      (kind === "lesson" || kind === "trailer")
    ) {
      const paths = await rpc("sample", { p_sku: sku });
      if (!paths?.[kind]) return fail(404);
      const { data } = await db.storage
        .from("learn-private")
        .createSignedUrl(paths[kind], 900);
      return data ? send({ url: data.signedUrl }) : fail(503);
    }
    // The first lesson of each course is free: video, revision sheet and practice quiz.
    if ((action === "free" || action === "free_check") && isCourseSku(sku)) {
      if (action === "free_check") {
        const answers = b.answers;
        if (!Array.isArray(answers) || answers.length > 50 || answers.some((x) => ![0, 1, 2, 3].includes(x as number)))
          return fail(400);
        const { data, error } = await db.rpc("dp_learn_free", { p_sku: sku, p_action: "check", p_answers: answers });
        return error ? fail(error.code === "PGRST202" ? 404 : 400) : send(data);
      }
      const { data, error } = await db.rpc("dp_learn_free", { p_sku: sku, p_action: "open" });
      if (error) return fail(error.code === "PGRST202" ? 404 : 503);
      const paths: string[] = [data.video, ...(data.reading ?? [])].filter(Boolean);
      const links = paths.length ? await db.storage.from("learn-private").createSignedUrls(paths, 900) : { data: [], error: null };
      if (links.error) return fail(503);
      const url = new Map((links.data ?? []).map((x) => [x.path, x.signedUrl]));
      return send({
        lesson: data.lesson,
        module: data.module,
        duration: data.duration,
        video: data.video ? url.get(data.video) ?? null : null,
        reading: (data.reading ?? []).map((p: string) => url.get(p)).filter(Boolean),
        questions: data.questions ?? [],
      });
    }
    const auth = await createClient();
    const {
      data: { user },
      error,
    } = await auth.auth.getUser();
    if (error || !user || user.is_anonymous) return fail(401);
    // Live checkout can open for one canary account before everyone.
    const checkout = gatewayEnv ? razorpayCheckoutConfig(user.id, gatewayEnv) : null;
    if (action === "status")
      return send({
        enabled: !!gateway && !!checkout,
        history: await rpc("history", { p_user: user.id }),
      });
    if (!gateway || !checkout) return fail(503);
    if (!isStoreSku(sku)) return fail(400);
    const args = { p_user: user.id, p_sku: sku };
    if (action === "order") {
      let o = await rpc("order", args);
      if (!o.order) {
        const created = await gateway.create(storePrice(sku), randomUUID());
        o = await rpc("register", {
          ...args,
          p_order: created.order,
          p_amount: created.amount,
        });
      }
      return send({ ...o, key: gateway.keyId, prefill: await checkoutPrefill(() => db, user) });
    }
    if (action === "verify" && orderId(b.order) && paymentId(b.payment)) {
      if (!(await rpc("owns_order", { ...args, p_order: b.order })))
        return fail(403);
      const proof = await confirmPayment(gateway, b.order, b.payment, b.signature);
      return proof ? await capture(proof, user.id) : fail(400);
    }
    return fail(400);
  } catch (e) {
    return fail(e instanceof Error && e.message === "42501" ? 403 : 503);
  }
}
