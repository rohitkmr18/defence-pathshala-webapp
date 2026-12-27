/**
 * Why a coin checkout ended without a payment. Razorpay's dashboard lists only payments that were
 * attempted, so a learner who closes the window before paying leaves no trace there. The site keeps
 * its own line per ended checkout in the server log: the Razorpay order id, the stage, and for a
 * failed payment Razorpay's own short codes. No name, email, phone or card detail is ever sent.
 */
export type CheckoutEndStage = "dismissed" | "payment_failed";
export type CheckoutEnd = {
  order: string; stage: CheckoutEndStage;
  code?: string; reason?: string; source?: string; step?: string;
};

const STAGES: ReadonlySet<string> = new Set(["dismissed", "payment_failed"]);
// Razorpay's error fields are short machine words such as BAD_REQUEST_ERROR or payment_cancelled.
const token = (x: unknown) => typeof x === "string" && /^[A-Za-z0-9_.-]{1,64}$/.test(x) ? x : undefined;

/** Keep only the short Razorpay codes from a payment.failed callback; drop descriptions and metadata. */
export function failureCodes(response: unknown): Omit<CheckoutEnd, "order" | "stage"> {
  const e = response && typeof response === "object" ? (response as { error?: unknown }).error : undefined;
  const r = e && typeof e === "object" ? e as Record<string, unknown> : {};
  const out: Omit<CheckoutEnd, "order" | "stage"> = {};
  for (const k of ["code", "reason", "source", "step"] as const) { const v = token(r[k]); if (v) out[k] = v; }
  return out;
}

/** Validate a request body into one log line's fields, or null. */
export function readCheckoutEnd(body: Record<string, unknown> | null, isOrder: (x: unknown) => x is string): CheckoutEnd | null {
  if (!body || !isOrder(body.order) || typeof body.stage !== "string" || !STAGES.has(body.stage)) return null;
  const end: CheckoutEnd = { order: body.order, stage: body.stage as CheckoutEndStage };
  if (end.stage === "payment_failed") Object.assign(end, failureCodes({ error: body }));
  return end;
}

/** A short, learner-facing line for a failed payment. Razorpay's description is shown only when it is plain text. */
export function failedPaymentNotice(response: unknown): string {
  const e = response && typeof response === "object" ? (response as { error?: unknown }).error : undefined;
  const d = e && typeof e === "object" ? (e as { description?: unknown }).description : undefined;
  const said = typeof d === "string" && d.length <= 160 && /^[\w\s.,'’()&/-]+$/.test(d) ? d.trim().replace(/\.$/, "") : "";
  return `The payment didn’t go through${said ? `: ${said}` : ""}. You can try again with UPI or another method. If money left your account, check your wallet history first: coins arrive once Razorpay confirms.`;
}
