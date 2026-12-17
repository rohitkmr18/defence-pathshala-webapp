/**
 * Presentation only: turns a coin price into an approximate rupee figure at the cheapest enabled
 * pack's rate, so a learner can see what "30 coins" means before choosing a pack. Charging always
 * uses the stored pack price; this value is never sent to the server or to Razorpay.
 */
export type PackRate = { amountPaise: number; coins: number };

type Plan = { amount_paise: number; purchased: number; promotional: number };

/** The cheapest valid enabled pack, as the rate learners pay for their first recharge. */
export function cheapestPack(plans: readonly Plan[] | null | undefined): PackRate | null {
  const plan = (plans ?? []).filter(({ amount_paise, purchased, promotional }) =>
    Number.isSafeInteger(amount_paise) && amount_paise > 0 &&
    Number.isSafeInteger(purchased) && purchased > 0 &&
    Number.isSafeInteger(promotional) && promotional >= 0,
  ).sort((a, b) => a.amount_paise - b.amount_paise)[0];
  return plan ? { amountPaise: plan.amount_paise, coins: plan.purchased + plan.promotional } : null;
}

/** "about ₹27" for 30 coins at ₹99 for 110 coins; null when no rate or price is usable. */
export function aboutRupees(coins: number, rate: PackRate | null | undefined): string | null {
  if (!rate || !Number.isSafeInteger(coins) || coins <= 0 || rate.coins <= 0 || rate.amountPaise <= 0) return null;
  const rupees = Math.max(1, Math.round((coins * rate.amountPaise) / rate.coins / 100));
  return "about ₹" + rupees.toLocaleString("en-IN");
}

export const rupeeLabel = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");
