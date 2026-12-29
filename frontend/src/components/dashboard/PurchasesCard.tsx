"use client";

import Link from "@/components/common/AppLink";
import { useEffect, useState } from "react";
import { ArrowRight, Wallet } from "lucide-react";

type Product = { engine: "mock" | "afcat"; test_id: string; title: string; coin_price: number; access: string };
type State = { balance: { purchased: number; promotional: number }; products: Product[] };
const OWNED = ["owned", "grandfathered", "admin"];

/** Wallet balance and the premium mocks a learner owns. Renders nothing while the wallet is closed. */
export default function PurchasesCard() {
  const [state, setState] = useState<State | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/wallet/state", { cache: "no-store", signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: State | null) => { if (data && !controller.signal.aborted) setState(data); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  if (!state) return null;
  const owned = state.products.filter((p) => OWNED.includes(p.access));
  const locked = state.products.length - owned.length;
  const coins = state.balance.purchased + state.balance.promotional;
  return (
    <section aria-labelledby="purchases-h" className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">Wallet</p>
          <h2 id="purchases-h" className="mt-1 text-xl font-black text-slate-900">{coins} coins</h2>
        </div>
        <Wallet className="h-6 w-6 text-slate-400" aria-hidden />
      </div>
      {owned.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {owned.map((p) => (
            <li key={`${p.engine}:${p.test_id}`} className="flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold text-slate-900">{p.title}</span>
              <Link href={p.engine === "afcat" ? "/afcat/lab" : "/mock-tests"} className="font-semibold text-slate-900 underline">Open</Link>
            </li>
          ))}
        </ul>
      ) : <p className="mt-2 text-sm text-slate-600">Premium full mocks you unlock appear here, with free retakes.</p>}
      <Link href="/dashboard/wallet" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
        {locked > 0 ? `${locked} premium mock${locked === 1 ? "" : "s"} to unlock` : "Open wallet"}<ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  );
}
