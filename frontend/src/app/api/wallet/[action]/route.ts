import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { walletEnabled, walletWelcomeClaimEnabled } from "@/lib/wallet/config";
import { object, orderId, paymentId, razorpay, razorpayCheckoutConfig, razorpayConfig, type PaymentEvidence } from "@/lib/wallet/razorpay";
import { walletAdmin, walletRPC, walletUser } from "@/lib/wallet/server";
import { isEngine, isUuid, type Engine } from "@/lib/wallet/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ action: string }> };
type Snapshot = { products?: { engine: Engine; test_id: string; coin_price: number; access: string }[]; plans?: unknown[] } & Record<string, unknown>;

const out = (status: number, body: unknown) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const notFound = () => out(404, { error: "Not found" });
const sameOrigin = (req: Request) => {
  const origin = req.headers.get("origin"), site = req.headers.get("sec-fetch-site");
  return origin === new URL(req.url).origin && (!site || site === "same-origin");
};
const credit = (p: PaymentEvidence) =>
  walletRPC<string>("dp_wallet_credit_captured", { p_order: p.order, p_payment: p.payment, p_amount: p.amount, p_currency: p.currency });

async function rawBody(request: Request, max: number) {
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  if (reader) {
    try {
      for (;;) {
        const chunk = await reader.read();
        if (chunk.done) break;
        length += chunk.value.length;
        if (length > max) { await reader.cancel(); return null; }
        chunks.push(chunk.value);
      }
    } finally { reader.releaseLock(); }
  }
  return Buffer.concat(chunks, length);
}

/**
 * Razorpay opens on a contact form unless it is prefilled. Send only the signed-in learner's own
 * verified e-mail and profile name, so they reach the payment methods sooner. Display only:
 * Razorpay may still ask for a phone number, and the learner can edit both fields.
 */
async function checkoutPrefill(user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> }) {
  const email = typeof user.email === "string" && user.email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email) ? user.email : undefined;
  let stored: unknown = null;
  try {
    const { data } = await walletAdmin().from("profiles").select("full_name").eq("id", user.id).maybeSingle();
    stored = data?.full_name;
  } catch { /* A missing name never blocks checkout. */ }
  const raw = [stored, user.user_metadata?.full_name, user.user_metadata?.name].find((v) => typeof v === "string" && v.trim());
  const name = typeof raw === "string" ? raw.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60) : "";
  return { ...(email ? { email } : {}), ...(name ? { name } : {}) };
}

/** Attach human titles to the paid products. Titles are display only; ids and prices come from the database. */
async function withTitles(snapshot: Snapshot) {
  const products = snapshot.products ?? [];
  const db = walletAdmin();
  const titles = new Map<string, string>();
  for (const [engine, table] of [["mock", "mock_tests"], ["afcat", "afcat_tests"]] as const) {
    const ids = products.filter((p) => p.engine === engine).map((p) => p.test_id);
    if (!ids.length) continue;
    const { data } = await db.from(table).select("id,title").in("id", ids);
    for (const row of data ?? []) titles.set(`${engine}:${row.id}`, String(row.title));
  }
  return products.map((p) => ({ ...p, title: titles.get(`${p.engine}:${p.test_id}`) ?? "Full mock" }));
}

export async function GET(req: NextRequest, context: Context) {
  if (!walletEnabled() || (await context.params).action !== "state") return notFound();
  try {
    const user = await walletUser();
    if (!user) return out(401, { error: "Sign in required" });
    const raw = await walletRPC<Snapshot | null>("dp_wallet_snapshot", { p_user: user.id });
    if (!raw) return notFound(); // The database switch is still off.
    // Capsule products have their own routes; the mock wallet UI only ever sees mock and AFCAT products.
    const snapshot: Snapshot = { ...raw, products: raw.products?.filter((p) => (p.engine as string) !== "capsule") };
    const params=new URL(req.url).searchParams;
    const select=params.get("product");
    const [engine,test]=select?.split(":")??[];
    if(select!==null&&(!isEngine(engine)||!isUuid(test)||select!==engine+":"+test))return out(400,{error:"Invalid product"});
    const slim=params.get("scope")==="summary";
    // The wallet default never exposes the paid catalogue. Only a selected
    // product or a learner's own prior access rows are eligible for projection.
    const products=slim ? [] : select
      ? await withTitles({...snapshot,products:snapshot.products?.filter(p=>p.engine===engine&&p.test_id===test)})
      : params.get("scope")==="owned"
        ? await withTitles({...snapshot,products:snapshot.products?.filter(p=>p.access==="owned"||p.access==="grandfathered")})
        : [];
    return out(200, { ...snapshot, ...(slim?{ledger:[]}:{}), products,
      welcome_claim_available: walletWelcomeClaimEnabled(),
      checkout: razorpayCheckoutConfig(user.id) !== null });
  } catch { return out(503, { error: "Wallet unavailable" }); }
}

export async function POST(req: NextRequest, context: Context) {
  if (!walletEnabled()) return notFound();
  const { action } = await context.params;
  if (!["claim", "unlock", "order", "verify", "webhook"].includes(action)) return notFound();
  try {
    if (action === "webhook") {
      // Server-to-server from Razorpay: authenticated by the signature over the raw body only.
      const cfg = razorpayConfig();
      if (!cfg) return out(503, { error: "Payments unavailable" });
      const raw = await rawBody(req, 256_000);
      if (!raw) return out(413, { error: "Payload too large" });
      const evidence = razorpay(cfg).readWebhook(raw, req.headers.get("x-razorpay-signature"));
      if (evidence === "ignored") return out(200, { result: "ignored" });
      if (!evidence) return out(400, { error: "Invalid webhook" });
      const result = await credit(evidence);
      // Unknown or mismatching payments get a 200 so Razorpay does not retry forever; nothing was credited.
      return out(200, { result });
    }
    if (!sameOrigin(req)) return out(403, { error: "Invalid origin" });
    const user = await walletUser();
    if (!user) return out(401, { error: "Sign in required" });
    const snapshot = await walletRPC<Snapshot | null>("dp_wallet_snapshot", { p_user: user.id });
    if (!snapshot) return notFound();
    if (action === "claim") {
      if (!walletWelcomeClaimEnabled()) return out(403, { result: "disabled" });
      return out(200, { result: await walletRPC<string>("dp_wallet_claim_signup", { p_user: user.id }) });
    }

    const raw = await rawBody(req, 4096);
    if (!raw) return out(413, { error: "Payload too large" });
    let body: ReturnType<typeof object>;
    try { body = object(JSON.parse(raw.toString("utf8"))); } catch { body = null; }
    if (!body) return out(400, { error: "Invalid request" });

    if (action === "unlock") {
      if (!isEngine(body.engine) || !isUuid(body.testId)) return out(400, { error: "Invalid product" });
      const result = await walletRPC<string>("dp_wallet_mock_access", { p_user: user.id, p_engine: body.engine, p_test: body.testId, p_buy: true });
      if (result === "free") return notFound(); // Not a paid product: nothing to buy.
      return out(result === "insufficient" ? 409 : 200, { result });
    }

    const cfg = action === "order" ? razorpayCheckoutConfig(user.id) : razorpayConfig();
    if (!cfg) return out(503, { error: "Payments unavailable" });
    const gateway = razorpay(cfg);
    if (action === "order") {
      const plan = (snapshot.plans ?? []).map(object).find((p) => p?.code === body.plan);
      const amount = plan?.amount_paise; // The price comes from the database, never from the request.
      if (typeof amount !== "number" || !Number.isSafeInteger(amount) || amount < 1) return out(400, { error: "Unavailable plan" });
      const created = await gateway.create(amount, "dp_" + randomBytes(12).toString("hex"));
      const registered = await walletRPC<boolean>("dp_wallet_register_order", {
        p_user: user.id, p_plan: body.plan, p_order: created.order, p_amount: created.amount,
      });
      return registered === true
        ? out(201, { ...created, keyId: gateway.keyId, prefill: await checkoutPrefill(user) })
        : out(409, { error: "Could not register order" });
    }
    // verify: the checkout callback. The signature is checked, then the payment is refetched from Razorpay.
    if (!orderId(body.order) || !paymentId(body.payment)) return out(400, { error: "Invalid checkout identifiers" });
    if ((await walletRPC<boolean>("dp_wallet_owns_order", { p_user: user.id, p_order: body.order })) !== true) return notFound();
    const payment = await gateway.verify(body.order, body.payment, body.signature);
    if (!payment) return out(400, { error: "Payment not verified" });
    const result = await credit(payment);
    return result === "mismatch" ? out(409, { error: "Payment does not match the order" }) : out(200, { result });
  } catch { return out(503, { error: "Wallet request could not be completed" }); }
}
