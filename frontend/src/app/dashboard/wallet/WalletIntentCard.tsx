"use client";

import Link from "@/components/common/AppLink";
import { useEffect, useState } from "react";
import { ArrowRight, Coins } from "lucide-react";
import { mockIntentHref, sectionalCoinCost, sectionalIntentLabel, sectionalIntentPool, encodePaidMockIntent, type PaidMockIntent } from "@/lib/mock/paid-mock-intent";
import { hasMockAccess, type WalletSnapshot } from "@/lib/wallet/client";

type Availability = { key: string; status: "available" | "unavailable" | "error"; adminFree: boolean };
type Pool = { exam: string; subject: string; topic: string; kind: string; available: number };
const coinText = (n: number) => n === 1 ? "1 coin" : n + " coins";

export default function WalletIntentCard({ intent, snapshot, step }: { intent: PaidMockIntent; snapshot?: WalletSnapshot; step: string | null }) {
  const [checked, setChecked] = useState<Availability>();
  const key = encodePaidMockIntent(intent);
  const selection = intent.kind === "sectional" ? sectionalIntentPool(intent) : null;
  const minimumSets = intent.kind === "sectional" ? intent.count / 25 : null;
  const { exam, subject, topic, kind } = selection ?? {};
  useEffect(() => {
    if (minimumSets === null) return;
    const controller = new AbortController();
    fetch("/api/sectionals", { cache: "no-store", signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw Error("unavailable");
        const data = await res.json() as { canStart?: boolean; adminFree?: boolean; pools?: Pool[] };
        if (!Array.isArray(data.pools)) throw Error("unavailable");
        const row = data.pools.find(p => p.exam === exam && p.subject === subject && p.topic === topic && p.kind === kind);
        return { status: data.canStart && row && Number.isFinite(row.available) && row.available >= minimumSets ? "available" : "unavailable", adminFree: data.adminFree === true } as const;
      })
      .then(result => { if (!controller.signal.aborted) setChecked({ key, ...result }); })
      .catch(() => { if (!controller.signal.aborted) setChecked({ key, status: "error", adminFree: false }); });
    return () => controller.abort();
  }, [key, minimumSets, exam, subject, topic, kind]);

  const current = checked?.key === key ? checked : null;
  const product = intent.kind === "full" ? snapshot?.products.find(p =>
    p.test_id.toLowerCase() === intent.testId && p.engine === (intent.paper === "afcat-full" ? "afcat" : "mock")) : null;
  const price = intent.kind === "full"
    ? product && Number.isSafeInteger(product.coin_price) && product.coin_price > 0 ? (hasMockAccess(product.access) ? 0 : product.coin_price) : null
    : current?.status === "available" ? current.adminFree ? 0 : sectionalCoinCost(intent.count) : null;
  const balance = snapshot ? snapshot.balance.purchased + snapshot.balance.promotional : null;
  const gap = balance !== null && price !== null ? Math.max(0, price - balance) : null;
  const ready = gap === 0;
  const broken = intent.kind === "full" ? !!snapshot && (!product || price === null) : current?.status === "unavailable";
  const unavailable = intent.kind === "sectional" && current?.status === "error";
  const title = intent.kind === "full" ? product?.title ?? "Your selected full mock" : sectionalIntentLabel(intent);
  const claim = !!snapshot && !snapshot.signup_claimed && snapshot.welcome_claim_available !== false;
  const continueLabel = broken || unavailable ? "Review your selection" : ready ? "Continue to your selected mock" : "Back to your selected mock";

  return <section aria-labelledby="wallet-selection-heading" className="scroll-mt-24 rounded-2xl border border-brass/50 bg-[#fbf6e4] p-4 text-ink sm:p-5">
    <div className="flex items-start gap-3">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-brass-soft"><Coins className="size-5" /></span>
      <div className="min-w-0">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[.14em] text-[#755a0d]">Your selected mock</p>
        <h2 id="wallet-selection-heading" className="mt-0.5 break-words text-lg font-black tracking-tight">{title}</h2>
        {broken
          ? <p className="mt-1 text-sm text-slate-700">This selection is no longer available as chosen. Review it before adding coins.</p>
          : unavailable ? <p className="mt-1 text-sm text-slate-700">We couldn’t verify availability. Review the selection before adding coins.</p>
          : price === null || balance === null ? <p className="mt-1 text-sm text-slate-700" role="status">Checking the current price and balance…</p>
          : <p className="mt-1 text-sm text-slate-700" aria-live="polite">{price ? `Costs ${coinText(price)}` : "No additional coins required"} · You have {coinText(balance)}{gap ? <> · <strong>{coinText(gap)} short</strong></> : null}</p>}
      </div>
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
      <Link href={mockIntentHref(intent)} className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-blue-700 ${ready ? "bg-ink text-white" : "border border-brass/50 bg-white text-ink"}`}>
        {continueLabel}<ArrowRight aria-hidden className="size-4" />
      </Link>
      {!broken && !unavailable && claim && (step === "claim" || (gap ?? 0) > 0) && <a className="inline-flex min-h-11 items-center text-sm font-bold text-blue-700 underline" href="#claim-welcome-coins">Claim welcome coins</a>}
      {!broken && !unavailable && (gap ?? 0) > 0 && <a className="inline-flex min-h-11 items-center text-sm font-bold text-blue-700 underline" href="#recharge-h">See recharge packs</a>}
    </div>
    <p className="mt-1.5 text-xs text-slate-600">Your selection is saved. Returning does not spend coins or start a timer.</p>
  </section>;
}
