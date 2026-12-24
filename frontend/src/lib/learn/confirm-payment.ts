import type { PaymentEvidence } from "@/lib/wallet/razorpay";

type Gateway = {
  verify(order: string, payment: string, signature: unknown): Promise<PaymentEvidence | null>;
  capturedForOrder(order: string): Promise<PaymentEvidence | null>;
};

/**
 * Proof that an order was paid, right after checkout. A checkout signature that is missing or does
 * not match proves nothing either way, so Razorpay itself is then asked about the order. Only call
 * this for an order the learner owns.
 */
export async function confirmPayment(gateway: Gateway, order: string, payment: string, signature: unknown): Promise<PaymentEvidence | null> {
  const signed = await gateway.verify(order, payment, signature).catch(() => null);
  if (signed) return signed;
  // No ids, keys or signature in the log: only which case it was.
  console.warn(`learn checkout: signature ${typeof signature === "string" ? "not accepted" : "missing"}, asking Razorpay about the order`);
  return gateway.capturedForOrder(order);
}
