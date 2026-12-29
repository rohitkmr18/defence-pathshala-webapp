"use client";

import Link from "@/components/common/AppLink";
import { ArrowRight, Coins } from "lucide-react";
import { useEffect, useState } from "react";
import { FULL_MOCK_COINS } from "@/lib/mock/paid-mock-intent";
import { cheapestPack, rupeeLabel, type PackRate } from "@/lib/wallet/rupee-hint";
import { DP_MOCKS_HREF } from "@/lib/mock/attempts";

type WalletSummary = {
  balance?: { purchased?: unknown; promotional?: unknown };
  plans?: unknown;
};
type Offer = { balance: number; pack: PackRate | null };

const count = (value: unknown) => (Number.isSafeInteger(value) && (value as number) >= 0 ? (value as number) : null);

/** Reads the learner's live balance and enabled packs. Shows nothing if the wallet can't be read. */
export function readOffer(data: WalletSummary | null | undefined): Offer | null {
  const purchased = count(data?.balance?.purchased);
  const promotional = count(data?.balance?.promotional);
  if (purchased === null || promotional === null) return null;
  const raw = data?.plans;
  const plans = Array.isArray(raw) ? (raw as { amount_paise: number; purchased: number; promotional: number }[]) : [];
  return { balance: purchased + promotional, pack: cheapestPack(plans) };
}

const cardClass = "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-ink sm:p-5";
const linkClass = "inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-bold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800";

/**
 * One card under a full mock score: what the next full mock costs and the cheapest coin pack
 * that pays for it, with a button to the wallet. Every figure comes from the live wallet; the
 * card never claims anything about results or ranks.
 */
export default function NextMockPackCard({ examLabel }: { examLabel: string }) {
  const [offer, setOffer] = useState<Offer | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/wallet/state?scope=summary", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const next = readOffer(await response.json());
        if (!controller.signal.aborted) setOffer(next);
      })
      .catch(() => { /* No wallet, no card. */ });
    return () => controller.abort();
  }, []);
  if (!offer) return null;

  const mocksLeft = Math.floor(offer.balance / FULL_MOCK_COINS);
  if (mocksLeft > 0) {
    return <section aria-label="Your next full mock" className={cardClass}>
      <div className="min-w-0">
        <h3 className="text-sm font-black">Keep going with your next {examLabel ? examLabel + " " : ""}full mock</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-700">
          You have {offer.balance} coins, enough for {mocksLeft} more full {mocksLeft === 1 ? "mock" : "mocks"} at {FULL_MOCK_COINS} coins each.
        </p>
      </div>
      <Link prefetch={false} href={DP_MOCKS_HREF} className={linkClass}>
        Choose your next mock <ArrowRight className="size-4 shrink-0" aria-hidden />
      </Link>
    </section>;
  }

  const pack = offer.pack;
  if (!pack) return null;
  const packMocks = Math.floor(pack.coins / FULL_MOCK_COINS);
  if (packMocks < 1) return null;
  const price = rupeeLabel(pack.amountPaise);
  return <section aria-label="Coins for your next full mock" className={cardClass}>
    <div className="min-w-0">
      <h3 className="text-sm font-black">Take your next {examLabel ? examLabel + " " : ""}full mock</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-700">
        Each full mock costs {FULL_MOCK_COINS} coins. The {price} pack gives you {pack.coins} coins, enough for {packMocks} full {packMocks === 1 ? "mock" : "mocks"}.
      </p>
    </div>
    <Link prefetch={false} href="/dashboard/wallet" className={linkClass}>
      <Coins className="size-4 shrink-0" aria-hidden /> Get coins · {price} <ArrowRight className="size-4 shrink-0" aria-hidden />
    </Link>
  </section>;
}
