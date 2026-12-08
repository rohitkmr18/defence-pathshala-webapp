import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { localWalletEnabled } from "@/lib/wallet/local-config";
import { localRazorpay, object, orderId, paymentId, type PaymentEvidence } from "@/lib/wallet/razorpay-local";
import { walletRPC, walletSameOrigin, walletUser } from "@/lib/wallet/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ action: string }> };
const out = (status: number, body: unknown) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const unavailable = () => out(404, { error: "Not found" });
const testId = () => process.env.DP_WALLET_CDS_GK_TEST_ID!;
async function credit(p: PaymentEvidence) {
  return walletRPC("dp_wallet_credit_captured", { p_order: p.order, p_payment: p.payment, p_amount: p.amount, p_currency: p.currency });
}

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

export async function GET(_req: NextRequest, context: Context) {
  if (!localWalletEnabled() || (await context.params).action !== "state") return unavailable();
  try {
    const user = await walletUser();
    if (!user) return out(401, { error: "Sign in required" });
    const [state, access] = await Promise.all([
      walletRPC("dp_wallet_review_snapshot", { p_user: user.id }),
      walletRPC("dp_wallet_mock_access", { p_user: user.id, p_test: testId(), p_buy: false }),
    ]);
    return state ? out(200, { ...state, access, fullMockCoins: 40, testId: testId() }) : unavailable();
  } catch { return out(503, { error: "Wallet unavailable" }); }
}

export async function POST(req: NextRequest, context: Context) {
  if (!localWalletEnabled()) return unavailable();
  const { action } = await context.params;
  if (!["claim", "unlock", "order", "verify", "webhook"].includes(action)) return unavailable();
  try {
    if (action === "webhook") {
      const raw = await rawBody(req, 256_000);
      if (!raw) return out(413, { error: "Payload too large" });
      const evidence = localRazorpay().readWebhook(raw, req.headers.get("x-razorpay-signature"));
      if (evidence === "ignored") return out(200, { result: "ignored" });
      if (!evidence) return out(400, { error: "Invalid webhook" });
      const result = await credit(evidence);
      if (result === "mismatch") return out(409, { error: "Payment does not match a registered order" });
      return out(200, { result });
    }
    if (!walletSameOrigin(req)) return out(403, { error: "Invalid origin" });
    const user = await walletUser();
    if (!user) return out(401, { error: "Sign in required" });
    const state = await walletRPC("dp_wallet_review_snapshot", { p_user: user.id });
    if (!state) return unavailable();
    if (action === "claim") return out(200, { claimed: await walletRPC("dp_wallet_claim_signup", { p_user: user.id }) === true });
    if (action === "unlock") {
      const result = await walletRPC("dp_wallet_mock_access", { p_user: user.id, p_test: testId(), p_buy: true });
      if (result === "free") return unavailable(); // A price must actually exist for the explicit buy operation.
      return out(result === "insufficient" ? 409 : 200, { result });
    }
    const raw = await rawBody(req, 4096);
    if (!raw) return out(413, { error: "Payload too large" });
    let body: ReturnType<typeof object>;
    try { body = object(JSON.parse(raw.toString("utf8"))); } catch { body = null; }
    if (!body) return out(400, { error: "Invalid request" });
    const gateway = localRazorpay();
    if (action === "order") {
      const plan = Array.isArray(state.plans) ? state.plans.map(object).find((plan: ReturnType<typeof object>) => plan?.code === body?.plan) : null;
      const amount = plan?.amount_paise;
      if (typeof amount !== "number" || !Number.isSafeInteger(amount) || amount < 1) return out(400, { error: "Unavailable plan" });
      const created = await gateway.create(amount, "dp_" + randomBytes(12).toString("hex"));
      const registered = await walletRPC("dp_wallet_register_order", {
        p_user: user.id, p_order: created.order, p_plan: body.plan, p_amount: created.amount,
      });
      return registered === true ? out(201, created) : out(409, { error: "Could not register order" });
    }
    if (!orderId(body.order) || !paymentId(body.payment)) return out(400, { error: "Invalid checkout identifiers" });
    if (await walletRPC("dp_wallet_owns_order", { p_user: user.id, p_order: body.order }) !== true) return unavailable();
    const payment = await gateway.verify(body.order, body.payment, body.signature);
    if (!payment) return out(400, { error: "Payment not verified" });
    const result = await credit(payment);
    return result === "mismatch" ? out(409, { error: "Payment does not match the order" }) : out(200, { result });
  } catch { return out(503, { error: "Wallet request could not be completed" }); }
}
