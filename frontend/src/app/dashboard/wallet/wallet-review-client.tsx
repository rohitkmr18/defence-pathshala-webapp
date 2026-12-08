"use client";

import { useEffect, useState } from "react";

type State = {
  balance: { purchased: number; promotional: number };
  ledger: { id: number; kind: string; purchased: number; promotional: number }[];
  access: string;
  fullMockCoins: number;
};

async function read() {
  const response = await fetch("/api/wallet/state", { cache: "no-store" });
  if (!response.ok) throw Error("Wallet preview unavailable");
  return response.json() as Promise<State>;
}
const descriptions: Record<string, string> = {
  purchased: "Mock unlocked. Retakes are free.",
  owned: "You already own this mock. No coins charged.",
  grandfathered: "You already have access through an earlier attempt.",
  admin: "Administrator review access. No coins charged.",
  insufficient: "Not enough coins to unlock this mock.",
};

export default function WalletReviewClient() {
  const [state, setState] = useState<State>();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    read().then(x => { if (active) setState(x); }).catch(() => { if (active) setNotice("Wallet preview unavailable."); });
    return () => { active = false; };
  }, []);
  async function act(action: "claim" | "unlock") {
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch("/api/wallet/" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const data = await response.json();
      const message = action === "claim" && response.ok ?
        (data.claimed ? "50 welcome coins credited." : "Welcome bonus not available or already claimed.") :
        descriptions[data.result] ?? "Wallet action unavailable.";
      setNotice(message);
      setState(await read());
    } catch { setNotice("Wallet action unavailable."); }
    finally { setBusy(false); }
  }
  const owned = state && ["owned", "grandfathered", "admin"].includes(state.access);
  return (
    <main className="mx-auto max-w-3xl space-y-5 p-5 sm:p-8">
      <header>
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-600">Defence Pathshala / Local review</p>
        <h1 className="mt-1 text-3xl font-black text-slate-900">Practice Wallet</h1>
        <p className="mt-2 text-sm text-slate-600">Synthetic data only. No live checkout or real charges.</p>
      </header>
      {state && <>
        <section aria-label="Wallet balance" className="rounded-3xl bg-[#101b2b] p-6 text-white">
          <p className="text-sm text-[#e7c65a]">Available coins</p>
          <p className="mt-1 text-4xl font-bold tabular-nums">{state.balance.purchased + state.balance.promotional}</p>
          <p className="mt-2 text-sm text-slate-300">{state.balance.purchased} purchased · {state.balance.promotional} promotional</p>
          <button className="mt-4 rounded-xl bg-[#e7c65a] px-4 py-3 text-sm font-bold text-[#101b2b] disabled:opacity-50" disabled={busy || state.ledger.some(x => x.kind === "signup")} onClick={() => act("claim")}>Claim welcome coins</button>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold text-slate-900">CDS GK Full Mock 01</h2>
          <p className="mt-2 text-sm text-slate-600">Permanent access and free retries.</p>
          {owned ? <p className="mt-3 font-semibold text-slate-900">Access unlocked</p> :
            <button disabled={busy || state.access !== "locked"} className="mt-4 rounded-xl bg-[#101b2b] px-4 py-3 text-sm font-bold text-white disabled:opacity-50" onClick={() => act("unlock")}>Unlock for {state.fullMockCoins} coins</button>}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold text-slate-900">Transaction history</h2>
          <ul className="mt-2 space-y-1 text-sm text-slate-700">{state.ledger.length ? state.ledger.map(row => <li key={row.id}>{row.kind}: {row.purchased + row.promotional} coins</li>) : <li>No transactions yet.</li>}</ul>
        </section>
      </>}
      <p role="status" className="text-sm font-medium text-slate-800">{notice}</p>
    </main>
  );
}
