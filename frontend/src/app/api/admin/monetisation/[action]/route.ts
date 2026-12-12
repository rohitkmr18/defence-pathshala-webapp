import { NextResponse, type NextRequest } from "next/server";
import { checkIsAdmin, hasSameOrigin } from "@/lib/admin";
import { walletEnabled } from "@/lib/wallet/config";
import { object, orderId, razorpay, razorpayConfig } from "@/lib/wallet/razorpay";
import { walletAdmin, walletRPC } from "@/lib/wallet/server";
import { isEngine, isUuid } from "@/lib/wallet/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ action: string }> };

const out = (status: number, body: unknown) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const coins = (x: unknown) => typeof x === "number" && Number.isInteger(x) && Math.abs(x) <= 100_000;
const text = (x: unknown, min: number, max: number) => typeof x === "string" && x.trim().length >= min && x.length <= max;
const reference = (x: unknown) => typeof x === "string" && /^[A-Za-z0-9:_-]{3,100}$/.test(x);

export async function GET(_req: NextRequest, context: Context) {
  const { action } = await context.params;
  if (!walletEnabled() || !["summary", "catalogue"].includes(action)) return out(404, { error: "Not found" });
  const admin = await checkIsAdmin();
  if (!admin.isAdmin) return out(admin.user ? 403 : 401, { error: "Administrator access required" });
  try {
    if (action === "summary") {
      const summary = await walletRPC("dp_wallet_admin_summary", { p_actor: admin.user.id });
      if (!summary || typeof summary !== "object") return out(403, { error: "Administrator access required" });
      const signupBonus = await walletRPC<number>("dp_wallet_get_signup_bonus", {}).catch(() => null);
      return out(200, { ...summary, signupBonus });
    }
    // Published full mocks that could be put on the paid catalogue.
    const db = walletAdmin();
    const [mock, afcat] = await Promise.all([
      db.from("mock_tests").select("id,title,code").eq("status", "PUBLISHED").order("code"),
      db.from("afcat_tests").select("id,title,code").eq("status", "PUBLISHED").eq("kind", "FULL_MOCK").order("code"),
    ]);
    return out(200, {
      mock: mock.data ?? [],
      afcat: afcat.error ? [] : afcat.data ?? [], // AFCAT tables may not exist in every project.
    });
  } catch { return out(503, { error: "Wallet unavailable" }); }
}

export async function POST(req: NextRequest, context: Context) {
  const { action } = await context.params;
  if (!walletEnabled() || !["adjust", "refund", "reverse", "product", "reconcile", "signup-bonus"].includes(action)) return out(404, { error: "Not found" });
  if (!hasSameOrigin(req)) return out(403, { error: "Invalid origin" });
  const admin = await checkIsAdmin();
  if (!admin.isAdmin) return out(admin.user ? 403 : 401, { error: "Administrator access required" });
  let body: ReturnType<typeof object>;
  try { body = object(await req.json()); } catch { body = null; }
  if (!body || !text(body.reason, 3, 500)) return out(400, { error: "A reason of 3 to 500 characters is required" });
  const actor = admin.user.id, reason = (body.reason as string).trim();
  try {
    if (action === "signup-bonus") {
      if (body.coins !== 30 && body.coins !== 50) return out(400, { error: "Choose 30 or 50 welcome coins" });
      const result = await walletRPC<string>("dp_wallet_admin_set_signup_bonus", { p_actor: actor, p_coins: body.coins, p_reason: reason });
      return out(result === "updated" || result === "unchanged" ? 200 : result === "forbidden" ? 403 : 409, { result });
    }
    if (action === "adjust") {
      if (!isUuid(body.userId) || !coins(body.purchased) || !coins(body.promotional) || !reference(body.reference)) {
        return out(400, { error: "Invalid adjustment" });
      }
      const result = await walletRPC<string>("dp_wallet_admin_adjust", {
        p_actor: actor, p_user: body.userId, p_purchased: body.purchased, p_promotional: body.promotional,
        p_reason: reason, p_reference: body.reference,
      });
      return out(result === "adjusted" ? 200 : result === "forbidden" ? 403 : 409, { result });
    }
    if (action === "refund") {
      if (!isUuid(body.userId) || !isEngine(body.engine) || !isUuid(body.testId)) return out(400, { error: "Invalid refund" });
      const result = await walletRPC<string>("dp_wallet_admin_refund_purchase", {
        p_actor: actor, p_user: body.userId, p_engine: body.engine, p_test: body.testId, p_reason: reason,
      });
      return out(result === "refunded" ? 200 : result === "forbidden" ? 403 : 409, { result });
    }
    if (action === "reverse") {
      if (typeof body.order !== "string" || !/^order_[A-Za-z0-9]{1,80}$/.test(body.order)) return out(400, { error: "Invalid order" });
      const result = await walletRPC<string>("dp_wallet_admin_reverse_recharge", { p_actor: actor, p_order: body.order, p_reason: reason });
      return out(result === "reversed" ? 200 : result === "forbidden" ? 403 : 409, { result });
    }
    if (action === "reconcile") {
      // A learner paid but neither the checkout callback nor the webhook credited the order. Ask Razorpay
      // what it holds for that order and credit through the same idempotent function; nothing else is trusted.
      if (!orderId(body.order)) return out(400, { error: "Invalid order" });
      const cfg = razorpayConfig();
      if (!cfg) return out(503, { error: "Payments unavailable" });
      const evidence = await razorpay(cfg).capturedForOrder(body.order);
      if (!evidence) return out(404, { result: "no_captured_payment" });
      const result = await walletRPC<string>("dp_wallet_admin_reconcile", {
        p_actor: actor, p_reason: reason,
        p_order: evidence.order, p_payment: evidence.payment, p_amount: evidence.amount, p_currency: evidence.currency,
      });
      return out(result === "credited" || result === "already_credited" ? 200 : result === "forbidden" ? 403 : 409, { result });
    }
    // product: put a published full mock on (or off) the paid catalogue without a deploy.
    const paidFrom = typeof body.paidFrom === "string" ? new Date(body.paidFrom) : null;
    if (!isEngine(body.engine) || !isUuid(body.testId) || typeof body.active !== "boolean" || !paidFrom || Number.isNaN(paidFrom.getTime())) {
      return out(400, { error: "Invalid product" });
    }
    const result = await walletRPC<string>("dp_wallet_admin_set_product", {
      p_actor: actor, p_engine: body.engine, p_test: body.testId, p_paid_from: paidFrom.toISOString(),
      p_active: body.active, p_reason: reason,
    });
    return out(result === "ok" ? 200 : result === "forbidden" ? 403 : 409, { result });
  } catch { return out(503, { error: "Wallet request could not be completed" }); }
}
