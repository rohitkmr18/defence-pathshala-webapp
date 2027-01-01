/**
 * Razorpay opens on the method list. Most learners pay by UPI, so both checkouts (coin packs and
 * courses) show UPI as the first block, above Razorpay's usual methods, which all stay available.
 * Razorpay's documented Standard Checkout display config: a named block, its place in the
 * sequence, and show_default_blocks so cards, netbanking and wallets follow it.
 */
export const UPI_FIRST_CONFIG = {
  display: {
    blocks: { upi: { name: "Pay with UPI", instruments: [{ method: "upi" }] } },
    sequence: ["block.upi"],
    preferences: { show_default_blocks: true },
  },
} as const;
