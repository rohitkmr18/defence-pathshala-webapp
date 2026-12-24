"use client";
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

/** Opens Razorpay for a course or the combo. `item` is what the buyer sees there. Resolves true once the payment is verified, false if dismissed. */
export async function buyCourse(sku: string, item: string, days: number): Promise<boolean> {
  const R = await loadRazorpay();
  const o = await storePost<{ key: string; order: string; amount: number; prefill?: { name?: string; email?: string } }>("order", { sku });
  return new Promise<boolean>((resolve, reject) => {
    new R({
      key: o.key,
      order_id: o.order,
      amount: o.amount,
      currency: "INR",
      name: "Defence Pathshala",
      description: `${item} · ${days} days access`,
      theme: { color: "#0a1628" },
      prefill: { ...(o.prefill?.name && { name: o.prefill.name }), ...(o.prefill?.email && { email: o.prefill.email }) },
      modal: { ondismiss: () => { trackLearningEvent("course_checkout_dismiss", { sku }); resolve(false); } },
      handler: async (r: Record<string, string>) => {
        try {
          await storePost("verify", {
            sku,
            order: o.order,
            payment: r.razorpay_payment_id,
            signature: r.razorpay_signature,
          });
          trackLearningEvent("course_paid", { sku, value: o.amount / 100, currency: "INR" });
          resolve(true);
        } catch (e) {
          reject(e);
        }
      },
    }).open();
    trackLearningEvent("course_checkout_open", { sku });
  });
}
