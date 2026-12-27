import { FULL_MOCK_COINS } from "@/lib/mock/paid-mock-intent";

/** Set once when setup grants the welcome coins; read and cleared by the notice on the next calm page. */
export const WELCOME_NOTICE_KEY = "dp_welcome_coins_notice";

/** The coins to announce, or null for anything that is not a fresh grant. */
export function welcomeCoinsFrom(result: unknown): number | null {
  if (!result || typeof result !== "object") return null;
  const coins = (result as { welcome_coins?: unknown }).welcome_coins;
  return typeof coins === "number" && Number.isSafeInteger(coins) && coins >= 0 ? coins : null;
}

export function welcomeNoticeText(coins: number): { title: string; detail: string } {
  if (coins <= 0) return { title: "Your welcome coins are in your wallet", detail: "Use them on a full mock or a sectional test." };
  return {
    title: `${coins} welcome coins added to your wallet`,
    detail: coins >= FULL_MOCK_COINS
      ? "That's enough for your first full mock, on us."
      : "Use them on a sectional test, on us.",
  };
}

// Never cover a test being taken, a practice run, sign-in or setup.
export const welcomeNoticeAllowedOn = (path: string) =>
  !path.startsWith("/mock/") && !path.startsWith("/afcat/") && !path.startsWith("/dashboard/practice/session") &&
  !path.startsWith("/onboarding") && !path.startsWith("/auth") && !path.startsWith("/dashboard/admin");
