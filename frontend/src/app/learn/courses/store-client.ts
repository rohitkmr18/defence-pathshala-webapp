"use client";
import { UPI_FIRST_CONFIG } from "@/lib/wallet/checkout-display";
import { COMBO, isCourseSku } from "@/lib/learn/catalogue";
import { trackLearningEvent } from "@/lib/learning-events";

/** Client helpers for the DP Learn store: free previews, purchase status and Razorpay checkout. */
export type StoreStatus = {
  enabled: boolean;
  history: { sku: string; paid: string; expires: string }[];
};
type Checkout = new (opts: Record<string, unknown>) => { open: () => void };

export async function storePost<T = Record<string, unknown>>(action: string, body: object = {}): Promise<T> {
  const r = await fetch("/api/learn/store", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...body }),
  });
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}

/** Signed, short-lived URL for a course's trailer or its first lesson. Works for guests. */
export async function previewUrl(sku: string, kind: "trailer" | "lesson") {
  return (await storePost<{ url: string }>("sample", { sku, kind })).url;
}

export function owns(status: StoreStatus | undefined, sku: string) {
  return !!status?.history.some((p) => (p.sku === sku || (p.sku === COMBO.sku && isCourseSku(sku))) && new Date(p.expires).getTime() > Date.now());
}

/** "22 Jun 2027": the last day a bought course stays open. Undefined for access that did not come from a purchase. */
export function accessUntil(status: StoreStatus | undefined, sku: string): string | undefined {
  const ends = (status?.history ?? [])
    .filter((p) => p.sku === sku || (p.sku === COMBO.sku && isCourseSku(sku)))
    .map((p) => new Date(p.expires).getTime())
    .filter((t) => t > Date.now());
  return ends.length ? new Date(Math.max(...ends)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : undefined;
}

async function loadRazorpay() {
  const w = window as Window & { Razorpay?: Checkout };
  if (!w.Razorpay)
    await new Promise<void>((ok, no) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      const timer = setTimeout(() => no(Error("timeout")), 12000);
      script.onload = () => {
        clearTimeout(timer);
        ok();
      };
      script.onerror = () => {
        clearTimeout(timer);
        no(Error("checkout"));
      };
      document.head.append(script);
    });
  if (!w.Razorpay) throw Error("checkout");
  return w.Razorpay;
}

/** Whether the learner now has this course or combo. The payment can also be confirmed behind the page, by Razorpay's own notice. */
async function opened(sku: string, waits: number[] = [0]): Promise<boolean> {
  for (const ms of waits) {
    if (ms) await new Promise((r) => setTimeout(r, ms));
    const status = await storePost<StoreStatus>("status").catch(() => undefined);
    if (owns(status, sku)) return true;
  }
  return false;
}

/** What a buyer reads when checkout ends in an error. After a payment, never invite a second one. */
export function checkoutMessage(e: unknown) {
  return (e as Error)?.message === "pending"
    ? "Your payment is being confirmed, and your course opens as soon as it is. Refresh in a minute, and please don’t pay again."
    : "Checkout didn’t open. Check your connection and try again.";
}

/**
 * Opens Razorpay for a course or the combo. `item` is what the buyer sees there. Resolves true once
 * the course is open, false if dismissed, and rejects with "pending" if a payment is still unconfirmed.
 */
export async function buyCourse(sku: string, item: string, days: number, waits: number[] = [0, 2000, 3000, 5000, 8000]): Promise<boolean> {
  const R = await loadRazorpay();
  const o = await storePost<{ key: string; order: string; amount: number; prefill?: { name?: string; email?: string } }>("order", { sku })
    .catch(async (e: Error) => {
      // Refused because it is already theirs, for example after a payment this page never heard about.
      if (e.message === "403" && (await opened(sku))) return null;
      throw e;
    });
  if (!o) return true;
  return new Promise<boolean>((resolve, reject) => {
    let paid = false;
    new R({
      key: o.key,
      order_id: o.order,
      amount: o.amount,
      currency: "INR",
      name: "Defence Pathshala",
      description: `${item} · ${days} days access`,
      theme: { color: "#0a1628" },
      config: UPI_FIRST_CONFIG,
      prefill: { ...(o.prefill?.name && { name: o.prefill.name }), ...(o.prefill?.email && { email: o.prefill.email }) },
      modal: {
        ondismiss: async () => {
          if (paid) return;
          trackLearningEvent("course_checkout_dismiss", { sku });
          // A UPI payment can finish in the other app after this window is closed.
          resolve(await opened(sku));
        },
      },
      handler: async (r: Record<string, string>) => {
        paid = true;
        try {
          await storePost("verify", {
            sku,
            order: o.order,
            payment: r.razorpay_payment_id,
            signature: r.razorpay_signature,
          });
        } catch {
          if (!(await opened(sku, waits))) return reject(Error("pending"));
        }
        trackLearningEvent("course_paid", { sku, value: o.amount / 100, currency: "INR" });
        resolve(true);
      },
    }).open();
    trackLearningEvent("course_checkout_open", { sku });
  });
}
