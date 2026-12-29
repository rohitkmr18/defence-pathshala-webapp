"use client";

import Link from "@/components/common/AppLink";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { WELCOME_COINS_AUTH, welcomeCoinsWalletHref } from "@/lib/auth-redirect";
import { encodePaidMockIntent, parsePaidMockIntent, welcomeIntentHref, type PaidMockIntent } from "@/lib/mock/paid-mock-intent";

export default function MockWelcomeLink({ from, learner, coins, initialIntent }: { from: "sectional-mocks" | "full-mocks"; learner: boolean; coins: number; initialIntent?: PaidMockIntent }) {
  const query = useSearchParams();
  const raw = query.get("intent");
  const live = parsePaidMockIntent(raw);
  const expected = from === "sectional-mocks" ? "sectional" : "full";
  const intent = (live?.kind === expected ? live : null) ?? (expected === "full" ? initialIntent : null);
  const href = learner
    ? welcomeCoinsWalletHref(from, intent ? encodePaidMockIntent(intent) : null)
    : intent ? welcomeIntentHref(intent) : WELCOME_COINS_AUTH + "?" + new URLSearchParams({ from });
  return <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-bold underline decoration-brass underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
    Claim {coins} welcome coins <ArrowRight aria-hidden className="size-4 shrink-0" />
  </Link>;
}
