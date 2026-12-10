"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

type Product = { engine: "mock" | "afcat"; test_id: string; title: string; coin_price: number; access: string };
type Plan = { code: string; amount_paise: number; purchased: number; promotional: number };
type Row = { id: number; kind: string; purchased: number; promotional: number; created_at: string };
type State = {
  balance: { purchased: number; promotional: number };
  ledger: Row[]; plans: Plan[]; products: Product[]; signup_claimed: boolean; checkout: boolean;
};
type CheckoutResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (o: Record<string, unknown>) => { open(): void; on(e: string, cb: () => void): void };

const OWNED = ["owned", "grandfathered", "admin"];
const KIND: Record<string, string> = {
  signup: "Welcome bonus", recharge: "Recharge", purchase: "Mock unlocked", refund: "Refund",
  reversal: "Recharge reversed", admin_adjust: "Adjustment by support",
};
const openHref = (p: Product) => (p.engine === "afcat" ? "/afcat/lab" : "/mock-tests");
const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");

async function read(): Promise<State> {
  const response = await fetch("/api/wallet/state", { cache: "no-store" });
  if (response.status === 404) throw Error("closed");
  if (!response.ok) throw Error("unavailable");
  return response.json();
}
async function post(action: string, body: unknown) {
  const response = await fetch("/api/wallet/" + action, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  return { status: response.status, data: await response.json().catch(() => ({})) };
}
function loadCheckout(): Promise<RazorpayCtor> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => (w.Razorpay ? resolve(w.Razorpay) : reject(Error("checkout")));
    s.onerror = () => reject(Error("checkout"));
    document.head.appendChild(s);
  });
}

export default function WalletClient() {
  const [state, setState] = useState<State>();
  const [closed, setClosed] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const focus = useSearchParams().get("unlock");
  const busyRef = useRef(false);

  const refresh = useCallback(async () => {
    try { setState(await read()); setNotice((n) => (n === "Wallet unavailable. Try again shortly." ? "" : n)); }
    catch (e) {
      if (e instanceof Error && e.message === "closed") setClosed(true);
      else setNotice("Wallet unavailable. Try again shortly.");
    }
  }, []);
  useEffect(() => {
    let live = true;
    read().then((v) => { if (live) setState(v); }).catch((e) => {
      if (!live) return;
      if (e instanceof Error && e.message === "closed") setClosed(true);
      else setNotice("Wallet unavailable. Try again shortly.");
    });
    return () => { live = false; };
  }, []);

  async function guarded(label: string, work: () => Promise<void>) {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(label); setNotice("");
    try { await work(); } catch { setNotice("That did not complete. Nothing was charged twice; refresh to check your balance."); }
    finally { busyRef.current = false; setBusy(""); await refresh(); }
  }
  const claim = () => guarded("claim", async () => {
    const { data } = await post("claim", {});
    setNotice({
      claimed: "50 welcome coins added.", already_claimed: "You have already claimed the welcome bonus.",
      duplicate_identity: "The welcome bonus was already claimed with this e-mail identity.",
      not_eligible: "Finish onboarding with a confirmed e-mail to claim the welcome bonus.",
    }[data.result as string] ?? "Welcome bonus unavailable.");
  });
  const unlock = (p: Product) => guarded("unlock:" + p.test_id, async () => {
    const { status, data } = await post("unlock", { engine: p.engine, testId: p.test_id });
    setNotice(data.result === "purchased" ? `${p.title} unlocked. Retakes are free.`
      : data.result === "owned" ? "You already own this mock. No coins charged."
      : status === 409 ? "Not enough coins yet. Recharge below to unlock it." : "That mock could not be unlocked.");
  });
  const recharge = (plan: Plan) => guarded("plan:" + plan.code, async () => {
    const created = await post("order", { plan: plan.code });
    if (created.status !== 201) { setNotice("Recharge is not available right now."); return; }
    const Razorpay = await loadCheckout();
    await new Promise<void>((resolve) => {
      const rzp = new Razorpay({
        key: created.data.keyId, order_id: created.data.order, amount: created.data.amount, currency: "INR",
        name: "Defence Pathshala", description: `${plan.purchased + plan.promotional} coins`,
        theme: { color: "#101b2b" },
        handler: async (r: CheckoutResponse) => {
          const v = await post("verify", { order: r.razorpay_order_id, payment: r.razorpay_payment_id, signature: r.razorpay_signature });
          setNotice(v.status === 200 ? "Payment received. Coins added to your wallet."
            : "Payment received. Your coins will appear within a minute; refresh if they do not.");
          resolve();
        },
        modal: { ondismiss: () => { setNotice("Checkout closed. No payment was made."); resolve(); } },
      });
      rzp.on("payment.failed", () => setNotice("Payment failed. No coins were added and nothing was charged."));
      rzp.open();
    });
  });

  if (closed) {
    return (
      <main className="mx-auto max-w-2xl p-6 sm:p-10">
        <h1 className="text-2xl font-black text-slate-900">Wallet</h1>
        <p className="mt-2 text-slate-600">The coin wallet has not opened yet. Everything you use today stays free.</p>
        <Link href="/dashboard" className="mt-4 inline-block font-semibold text-slate-900 underline">Back to Command Centre</Link>
      </main>
    );
  }
  const total = state ? state.balance.purchased + state.balance.promotional : 0;
  const locked = state?.products.filter((p) => !OWNED.includes(p.access)) ?? [];
  const owned = state?.products.filter((p) => OWNED.includes(p.access)) ?? [];

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <header>
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-600">Defence Pathshala</p>
        <h1 className="mt-1 text-3xl font-black text-slate-900">Wallet</h1>
        <p className="mt-2 text-sm text-slate-600">All PYQs in Decode and Drill and daily Current Affairs stay free. Coins unlock premium full mocks.</p>
      </header>
      <p role="status" aria-live="polite" className={notice ? "rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-slate-900" : "sr-only"}>{notice}</p>
      {!state ? <div className="h-40 animate-pulse rounded-3xl bg-slate-100" aria-label="Loading wallet" /> : <>
        <section aria-label="Wallet balance" className="rounded-3xl bg-[#101b2b] p-6 text-white">
          <p className="text-sm text-[#e7c65a]">Available coins</p>
          <p className="mt-1 text-5xl font-bold tabular-nums">{total}</p>
          <p className="mt-2 text-sm text-slate-300">{state.balance.purchased} purchased · {state.balance.promotional} bonus</p>
          {!state.signup_claimed && (
            <button onClick={claim} disabled={!!busy} className="mt-4 min-h-11 rounded-xl bg-[#e7c65a] px-4 text-sm font-bold text-[#101b2b] disabled:opacity-50">
              Claim your 50 welcome coins
            </button>
          )}
        </section>

        {locked.length > 0 && (
          <section aria-labelledby="unlock-h" className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 id="unlock-h" className="text-xl font-bold text-slate-900">Premium full mocks</h2>
            <p className="mt-1 text-sm text-slate-600">One unlock is yours for good: unlimited retakes, answer key, explanations and analysis.</p>
            <ul className="mt-3 space-y-3">
              {locked.map((p) => {
                const short = Math.max(0, p.coin_price - total);
                const key = `${p.engine}:${p.test_id}`;
                return (
                  <li key={key} className={`rounded-xl border p-4 ${focus === key ? "border-[#e7c65a] bg-amber-50" : "border-slate-200"}`}>
                    <p className="font-bold text-slate-900">{p.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{p.coin_price} coins{short > 0 ? ` · you need ${short} more` : ""}</p>
                    <button onClick={() => unlock(p)} disabled={!!busy || short > 0}
                      className="mt-3 min-h-11 rounded-xl bg-[#101b2b] px-4 text-sm font-bold text-white disabled:opacity-50">
                      {busy === "unlock:" + p.test_id ? "Unlocking…" : `Unlock for ${p.coin_price} coins`}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="recharge-h" className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="recharge-h" className="text-xl font-bold text-slate-900">Add coins</h2>
          {state.plans.length === 0 || !state.checkout ? <p className="mt-2 text-sm text-slate-600">Recharge is not open yet.</p> : (
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {state.plans.map((plan) => (
                <li key={plan.code} className={`rounded-xl border p-4 ${plan.code === "POPULAR" ? "border-[#e7c65a] bg-amber-50" : "border-slate-200"}`}>
                  {plan.code === "POPULAR" && <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">Most popular</p>}
                  <p className="text-2xl font-black text-slate-900">{rupees(plan.amount_paise)}</p>
                  <p className="text-sm text-slate-700">{plan.purchased + plan.promotional} coins</p>
                  <p className="text-xs text-slate-500">{plan.purchased} + {plan.promotional} bonus</p>
                  <button onClick={() => recharge(plan)} disabled={!!busy}
                    className="mt-3 min-h-11 w-full rounded-xl bg-[#101b2b] px-3 text-sm font-bold text-white disabled:opacity-50">
                    {busy === "plan:" + plan.code ? "Opening…" : "Buy"}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-slate-600">
            <li>Coins work only inside Defence Pathshala. They cannot be withdrawn, transferred or exchanged for cash, and they do not expire.</li>
            <li>Bonus coins are used before purchased coins.</li>
            <li>If a payment succeeds but coins are missing, or an unlock fails, we fix it or refund you. Changed your mind after coins are credited? Those are not refunded, but your legal rights are unaffected.</li>
          </ul>
        </section>

        {owned.length > 0 && (
          <section aria-labelledby="own-h" className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 id="own-h" className="text-xl font-bold text-slate-900">Your mocks</h2>
            <ul className="mt-3 space-y-2">
              {owned.map((p) => (
                <li key={`${p.engine}:${p.test_id}`} className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-slate-900">{p.title}</span>
                  <Link href={openHref(p)} className="rounded-lg border border-slate-300 px-3 py-2 font-semibold text-slate-900">Open</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="hist-h" className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="hist-h" className="text-lg font-bold text-slate-900">History</h2>
          <ul className="mt-2 divide-y divide-slate-100 text-sm">
            {state.ledger.length === 0 ? <li className="py-2 text-slate-600">No transactions yet.</li> : state.ledger.map((r) => {
              const n = r.purchased + r.promotional;
              return (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                  <span><span className="font-medium text-slate-900">{KIND[r.kind] ?? r.kind}</span>
                    <span className="ml-2 text-xs text-slate-500">{new Date(r.created_at).toLocaleDateString("en-IN")}</span></span>
                  <span className={`font-bold tabular-nums ${n < 0 ? "text-slate-700" : "text-emerald-700"}`}>{n > 0 ? "+" : ""}{n}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </>}
    </main>
  );
}
