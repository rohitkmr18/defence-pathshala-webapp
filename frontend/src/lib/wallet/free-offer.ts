import { walletEnabled, walletWelcomeClaimEnabled } from "@/lib/wallet/config";

/**
 * How a new learner can take a full mock today:
 * - "all-free": mocks are not priced (wallet off);
 * - "first-free": the signup bonus is on (30 welcome coins, and a full mock costs FULL_MOCK_COINS = 30);
 * - "paid": every full mock needs coins the learner buys.
 * Public pages use this so "free" copy never outlives the offer.
 */
export type FullMockOffer = "all-free" | "first-free" | "paid";

export function fullMockOffer(): FullMockOffer {
  if (!walletEnabled()) return "all-free";
  return walletWelcomeClaimEnabled() ? "first-free" : "paid";
}

export function firstFullMockFree(): boolean {
  return fullMockOffer() !== "paid";
}

/** One sentence for public pages, or "" when no full mock is free. Starts with a space so it can follow a sentence. */
export function freeMockSentence(offer: FullMockOffer = fullMockOffer()): string {
  if (offer === "all-free") return " Full mocks are free right now.";
  if (offer === "first-free") return " New learners get welcome coins that cover their first full mock.";
  return "";
}
