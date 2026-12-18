import { randomUUID } from "node:crypto";
import { createClient as admin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { hasSameOrigin } from "@/lib/admin";
import {
  razorpayConfig,
  razorpay,
  object,
  orderId,
  paymentId,
  type PaymentEvidence,
} from "@/lib/wallet/razorpay";
import { COURSE_PRICE_PAISE } from "@/lib/learn/catalogue";
const send = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (status: number) => send({ error: true }, status);
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !url ||
    !key ||
    process.env.NEXT_PUBLIC_LEARN_PILOT !== "1" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.LEARN_STAGING_URL !== url
  )
    return fail(404);
  const db = admin(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const cfg = razorpayConfig({
    ...process.env,
    RAZORPAY_API_ORIGIN: undefined,
    RAZORPAY_KEY_ID: process.env.LEARN_TEST_KEY_ID,
    RAZORPAY_KEY_SECRET: process.env.LEARN_TEST_KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: process.env.LEARN_TEST_WEBHOOK_SECRET,
  });
  const gateway = cfg?.keyId.startsWith("rzp_test_") ? razorpay(cfg) : null;
  async function rpc(action: string, args: Record<string, unknown>) {
    const { data, error } = await db.rpc("dp_learn_store", {
      p_action: action,
      ...args,
    });
    if (error) throw Error(error.code);
    return data;
  }
  async function capture(e: PaymentEvidence, u: string | null) {
    if (e.amount !== COURSE_PRICE_PAISE || e.currency !== "INR") return fail(400);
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
      const ev = gateway.readWebhook(
        raw,
        req.headers.get("x-razorpay-signature"),
      );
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
      (sku === "physics" || sku === "biology") &&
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
    if ((action === "free" || action === "free_check") && (sku === "physics" || sku === "biology")) {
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
    if (action === "status")
      return send({
        enabled: !!gateway,
        history: await rpc("history", { p_user: user.id }),
      });
    if (!gateway) return fail(503);
    if (sku !== "physics" && sku !== "biology") return fail(400);
    const args = { p_user: user.id, p_sku: sku };
    if (action === "order") {
      let o = await rpc("order", args);
      if (!o.order) {
        const created = await gateway.create(COURSE_PRICE_PAISE, randomUUID());
        o = await rpc("register", {
          ...args,
          p_order: created.order,
          p_amount: created.amount,
        });
      }
      return send({ ...o, key: gateway.keyId });
    }
    if (action === "verify" && orderId(b.order) && paymentId(b.payment)) {
      if (!(await rpc("owns_order", { ...args, p_order: b.order })))
        return fail(403);
      const proof = await gateway.verify(b.order, b.payment, b.signature);
      return proof ? await capture(proof, user.id) : fail(400);
    }
    return fail(400);
  } catch (e) {
    return fail(e instanceof Error && e.message === "42501" ? 403 : 503);
  }
}
