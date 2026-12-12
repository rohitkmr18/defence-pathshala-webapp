"use client";

import Link from "next/link";
import { ArrowLeft, BarChart3, ChevronDown, Coins, History, Mail, Play } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/contact";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { hasMockAccess, notifyWalletChanged, readWalletSnapshot as read, type WalletProduct } from "@/lib/wallet/client";

type State = Awaited<ReturnType<typeof read>>;
type Product = WalletProduct;
type Plan = State["plans"][number];
type Attempt = { title: string; format: "Full mock" | "Sectional test"; href: string; action: "See analysis" | "Resume"; date?: string; detail?: string };
type AttemptState = { status: "idle" | "loading" | "error" } | { status: "ready"; full: Attempt[] | null; sectional: Attempt[] | null };
type CheckoutResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (o: Record<string, unknown>) => { open(): void; on(e: string, cb: () => void): void };

const KIND: Record<string, string> = {
  signup: "Welcome bonus", recharge: "Recharge", purchase: "Mock unlocked", refund: "Refund",
  reversal: "Recharge reversed", admin_adjust: "Adjustment by support",
};
const openHref = (p: Product) => (p.engine === "afcat" ? "/afcat/lab" : "/mock-tests");
const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");
// Presentation only: derived from the plan the server already sent; never used for charging.
const perCoin = (paise: number, coins: number) => "₹" + (paise / 100 / Math.max(1, coins)).toFixed(2);
const FOCUS = "focus-visible:outline-[#8a6d12]!";
const CARD = "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(10,22,40,.04)] sm:p-6";
const PRIMARY = `min-h-11 rounded-xl bg-ink px-4 text-sm font-bold text-white transition hover:bg-ink-3 active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

const COIN_FAQS = [
  ["How do I get coins?", "Claim the one-time welcome bonus if you’re eligible, or choose a recharge pack. Razorpay opens only after you select a pack."],
  ["What does a full mock unlock?", "A full mock costs 40 coins. Once unlocked, retake that same paper without another charge and open the analysis from your completed attempt. If you attempted a paper before it became paid, that paper stays open to you."],
  ["Do coins expire or transfer?", "No. Coins do not expire. They work only on Defence Pathshala and cannot be withdrawn, transferred or exchanged for cash. Bonus coins are spent first."],
  ["My payment went through but the coins are missing. What now?", "Check your wallet history before trying again. If coins are still missing or an unlock fails, email support with your payment reference so we can resolve it or issue a refund. Change-of-mind refunds are not offered after credit, without affecting your legal rights."],
] as const;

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

function BackToMocks() {
  return (
    <Link href="/mock-tests" className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-extrabold text-ink shadow-sm hover:border-brass hover:bg-[#fbf6e4] ${FOCUS}`}>
      <ArrowLeft className="size-4" aria-hidden="true" /> Back to mocks
    </Link>
  );
}

function WalletAttemptHistory() {
  const [history, setHistory] = useState<AttemptState>({ status: "idle" });
  const pending = useRef(false);
  async function load() {
    if (pending.current) return;
    pending.current = true;
    setHistory({ status: "loading" });
    try {
      const response = await fetch("/api/wallet/attempt-history", { cache: "no-store" });
      if (!response.ok) throw new Error("Attempts unavailable");
      const data = await response.json() as { full: Attempt[] | null; sectional: Attempt[] | null };
      setHistory({ status: "ready", ...data });
    } catch {
      setHistory({ status: "error" });
    } finally {
      pending.current = false;
    }
  }
  return <details className="group rounded-2xl border border-slate-200/80 bg-white shadow-sm"
    onToggle={(event) => { if (event.currentTarget.open && history.status === "idle") void load(); }}>
    <summary className={`flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl p-4 sm:p-5 [&::-webkit-details-marker]:hidden ${FOCUS}`}>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fbf6e4] text-[#755a0d]"><History className="size-5" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-black text-ink">Attempt history</span>
        <span className="block text-xs leading-relaxed text-slate-600">Resume a test or revisit your analysis.</span>
      </span>
      <ChevronDown className="size-4 shrink-0 text-slate-600 motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" />
    </summary>
    <div className="space-y-4 border-t border-slate-200 px-4 py-3 sm:px-5">
      {history.status === "loading" && <p role="status" className="text-sm text-slate-600">Loading your attempts…</p>}
      {history.status === "error" && <div className="flex flex-wrap items-center gap-2">
        <p role="status" className="text-sm text-slate-600">We couldn’t load your attempts.</p>
        <button type="button" className={`min-h-11 rounded-lg border border-slate-300 px-3 text-sm font-bold text-ink ${FOCUS}`} onClick={() => void load()}>Try again</button>
      </div>}
      {history.status === "ready" && ([
        { label: "Full mocks", rows: history.full, href: "/mock-tests" },
        { label: "Sectional tests", rows: history.sectional, href: "/mock-tests?mode=sectional" },
      ]).map(({ label, rows, href }) => <section aria-label={label} key={label}>
        <h3 className="text-sm font-extrabold text-ink">{label}</h3>
        {rows === null ? <p className="mt-1 text-sm text-slate-600">History is temporarily unavailable. <Link href={href} className="font-bold underline">Open {label.toLowerCase()}</Link></p>
          : rows.length === 0 ? <p className="mt-1 text-sm text-slate-600">No attempts yet.</p>
          : <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/60 px-3">
            {rows.map(({ title, href, date, action, detail }) => <li key={action + ":" + href} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
              <div className="min-w-0"><p className="text-sm font-bold text-ink [overflow-wrap:anywhere]">{title}</p>
                <p className="text-xs text-slate-600">{[detail, date && Number.isFinite(Date.parse(date)) ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(date)) : null].filter(Boolean).join(" · ")}</p>
              </div>
              <Link href={href} aria-label={action + ": " + title} className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-extrabold text-ink hover:border-brass ${FOCUS}`}>
                {action === "Resume" ? <Play className="size-3.5" aria-hidden="true" /> : <BarChart3 className="size-3.5" aria-hidden="true" />}{action}
              </Link>
            </li>)}
          </ul>}
      </section>)}
    </div>
  </details>;
}

export default function WalletClient() {
  const [state, setState] = useState<State>();
  const [closed, setClosed] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const focus = useSearchParams().get("unlock");
  const busyRef = useRef(false);

  const refresh = useCallback(async () => {
    try { setState(await read()); setClosed(false); setNotice((n) => (n === "Wallet unavailable. Try again shortly." ? "" : n)); }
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
    finally { busyRef.current = false; setBusy(""); await refresh(); notifyWalletChanged(); }
  }
  const claim = () => guarded("claim", async () => {
    const { status, data } = await post("claim", {});
    if (status === 401) { setNotice("Sign in again to claim your welcome coins."); return; }
    if (status >= 500) { setNotice("The welcome bonus couldn’t be checked. Try again shortly."); return; }
    setNotice({
      claimed: "Welcome coins added.", already_claimed: "You have already claimed the welcome bonus.",
      duplicate_identity: "The welcome bonus was already claimed with this e-mail identity.",
      disabled: "Welcome coins aren’t available in this payment-only preview.",
      not_eligible: "Finish onboarding with a confirmed e-mail to claim the welcome bonus.",
    }[data.result as string] ?? "Welcome bonus unavailable.");
  });
  const unlock = (p: Product) => guarded("unlock:" + p.test_id, async () => {
    const { status, data } = await post("unlock", { engine: p.engine, testId: p.test_id });
    setNotice(data.result === "purchased" ? `${p.title} unlocked. Retakes are free.`
      : data.result === "owned" ? "You already own this mock. No coins charged."
      : status === 409 ? "Not enough coins yet. Choose a recharge pack to unlock it." : "That mock could not be unlocked.");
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
        <BackToMocks />
        <h1 className="mt-4 text-2xl font-black text-slate-900">Wallet</h1>
        <p className="mt-2 text-slate-600">The coin wallet has not opened yet. Everything you use today stays free.</p>
      </main>
    );
  }
  const total = state ? state.balance.purchased + state.balance.promotional : 0;
  const locked = state?.products.filter((p) => !hasMockAccess(p.access)) ?? [];
  const owned = state?.products.filter((p) => hasMockAccess(p.access)) ?? [];

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-5 sm:space-y-5 sm:px-6 sm:py-8">
      <header>
        <BackToMocks />
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6d12]">Defence Pathshala</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-ink">Wallet</h1>
        <p className="mt-2 text-sm text-slate-600">All PYQs in Decode and Drill and daily Current Affairs stay free. Coins unlock premium full mocks and sectional tests.</p>
      </header>
      <p role="status" aria-live="polite" className={notice ? "rounded-xl border border-brass/40 bg-[#fbf6e4] px-4 py-3 text-sm font-medium text-ink" : "sr-only"}>{notice}</p>
      {!state ? <div className="h-40 animate-pulse rounded-3xl bg-slate-200/70" aria-label="Loading wallet" /> : (
        <section aria-label="Wallet balance" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-ink-2 to-ink-3 p-6 text-white shadow-lg ring-1 ring-brass/30 sm:p-8">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brass-soft to-transparent" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass-soft">Available coins</p>
          <p className="mt-2 text-6xl font-black tabular-nums tracking-tight sm:text-7xl">{total}</p>
          <p className="mt-3 text-sm text-slate-300">{state.balance.purchased} purchased · {state.balance.promotional} bonus</p>
          {!state.signup_claimed && state.welcome_claim_available === false && (
            <p id="claim-welcome-coins" className="mt-4 text-sm text-slate-300">Welcome coins aren’t available in this payment-only preview.</p>
          )}
          {!state.signup_claimed && state.welcome_claim_available !== false && (
            <button id="claim-welcome-coins" onClick={claim} disabled={!!busy} className="mt-5 scroll-mt-24 min-h-11 w-full rounded-xl bg-brass-soft px-4 text-sm font-bold text-ink transition hover:bg-brass active:scale-[.99] disabled:opacity-50 sm:w-auto focus-visible:outline-white!">
              Claim your {state.signup_bonus_coins ?? 50} welcome coins
            </button>
          )}
        </section>
      )}
      <section id="recharge-h" aria-labelledby="choose-coins-h" className={`${CARD} scroll-mt-24`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#755a0d]">Wallet recharge</p>
            <h2 id="choose-coins-h" className="mt-1 text-xl font-bold tracking-tight text-ink">Choose a coin pack</h2>
            <p className="mt-1 text-sm text-slate-600">Pay once. Use your coins whenever you’re ready.</p>
          </div>
        </div>
        {!state ? <p className="mt-3 text-sm text-slate-600">Loading recharge packs…</p> : state.plans.length === 0 ? <p className="mt-3 text-sm text-slate-600">Recharge is not open yet.</p> : (
          <>
            {!state.checkout && <p className="mt-3 text-sm text-slate-600">You can compare packs. Checkout is currently unavailable.</p>}
            <ul className="mt-4 grid gap-3 md:grid-cols-3">
              {[...state.plans].sort((a, b) => a.amount_paise - b.amount_paise).map((plan) => {
                const recommended = plan.code === "POPULAR";
                const coins = plan.purchased + plan.promotional;
                return (
                  <li key={plan.code} className={`flex flex-col rounded-2xl border p-4 ${recommended ? "border-brass bg-[#fbf6e4] ring-1 ring-brass/60" : "border-slate-200 bg-[#fcfbf8]"}`}>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        {recommended && <span className="mb-1 inline-block rounded-full bg-brass-soft px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-ink">Recommended</span>}
                        <p className="text-[clamp(1.25rem,6vw,1.75rem)] font-black leading-none tabular-nums tracking-tight text-ink">{rupees(plan.amount_paise)}</p>
                        <p className="mt-1.5 text-xs leading-snug text-slate-600">≈ {perCoin(plan.amount_paise, coins)} per coin</p>
                      </div>
                      <div className="shrink-0 border-l border-brass/35 pl-2 text-right sm:pl-3">
                        <p className="flex items-center justify-end gap-1.5 text-[clamp(1.5rem,7vw,2.125rem)] font-black leading-none tabular-nums tracking-tight text-ink">
                          <Coins className="size-4 shrink-0 text-[#8a6d12]" aria-hidden="true" />{coins.toLocaleString("en-IN")}
                        </p>
                        <p className="mt-1 text-xs font-bold leading-tight text-slate-700">total coins</p>
                      </div>
                    </div>
                    <p className="mb-3 text-xs leading-relaxed text-slate-600">{plan.purchased} purchased + {plan.promotional} bonus</p>
                    <button onClick={() => recharge(plan)} disabled={!!busy || !state.checkout}
                      className={`mt-auto w-full ${PRIMARY}`}>
                      {busy === "plan:" + plan.code ? "Opening…" : state.checkout ? `Recharge for ${rupees(plan.amount_paise)}` : "Checkout unavailable"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <WalletAttemptHistory />

      {state && <>
        {locked.length > 0 && (
          <section aria-labelledby="unlock-h" className={CARD}>
            <h2 id="unlock-h" className="text-xl font-bold tracking-tight text-ink">Premium full mocks</h2>
            <p className="mt-1 text-sm text-slate-600">One unlock is yours for good: unlimited retakes, answer key, explanations and analysis.</p>
            <ul className="mt-4 space-y-3">
              {locked.map((p) => {
                const short = Math.max(0, p.coin_price - total);
                const key = `${p.engine}:${p.test_id}`;
                return (
                  <li key={key} className={`rounded-xl border p-4 transition ${focus === key ? "border-brass bg-[#fbf6e4] ring-1 ring-brass/40" : "border-slate-200 bg-[#fcfbf8]"}`}>
                    <p className="font-bold text-ink">{p.title}</p>
                    <p className="mt-1 text-sm text-slate-600"><span className="font-semibold tabular-nums text-[#8a6d12]">{p.coin_price} coins</span>{short > 0 ? ` · you need ${short} more` : ""}</p>
                    <button onClick={() => unlock(p)} disabled={!!busy || short > 0}
                      className={`mt-3 w-full sm:w-auto ${PRIMARY}`}>
                      {busy === "unlock:" + p.test_id ? "Unlocking…" : `Unlock for ${p.coin_price} coins`}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {owned.length > 0 && (
          <section aria-labelledby="own-h" className={CARD}>
            <h2 id="own-h" className="text-xl font-bold tracking-tight text-ink">Your mocks</h2>
            <ul className="mt-3 space-y-2">
              {owned.map((p) => (
                <li key={`${p.engine}:${p.test_id}`} className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-ink">{p.title}</span>
                  <Link href={openHref(p)} className={`inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 font-semibold text-ink transition hover:border-brass hover:bg-[#fbf6e4] ${FOCUS}`}>Open</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="hist-h" className={CARD}>
          <h2 id="hist-h" className="text-lg font-bold tracking-tight text-ink">History</h2>
          <ul className="mt-2 divide-y divide-slate-100 text-sm">
            {state.ledger.length === 0 ? <li className="py-2 text-slate-600">No transactions yet.</li> : state.ledger.map((r) => {
              const n = r.purchased + r.promotional;
              return (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                  <span><span className="font-medium text-ink">{KIND[r.kind] ?? r.kind}</span>
                    <span className="ml-2 text-xs text-slate-500">{new Date(r.created_at).toLocaleDateString("en-IN")}</span></span>
                  <span className={`font-bold tabular-nums ${n < 0 ? "text-slate-700" : "text-emerald-700"}`}>{n > 0 ? "+" : ""}{n}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </>}

      <section aria-labelledby="coins-guide-h" className={CARD}>
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#755a0d]">Wallet guide</p>
        <h2 id="coins-guide-h" className="mt-1 text-xl font-bold tracking-tight text-ink">How coins work</h2>
        <p className="mt-1 text-sm text-slate-600">Decode and Drill PYQs and daily Current Affairs stay free.</p>
        <dl className="mt-4 grid gap-2 sm:grid-cols-3">
          {[["Full mock","40"], ["Sectional · 25 questions","10"], ["Sectional · 50 questions","15"]].map(([label, coins]) => (
            <div key={label} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 sm:flex-col sm:items-start">
              <dt className="text-xs font-semibold text-slate-700">{label}</dt>
              <dd className="flex shrink-0 items-center gap-1 text-sm font-black text-ink"><Coins className="size-3.5 text-[#8a6d12]" aria-hidden="true" />{coins} coins</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
          {COIN_FAQS.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className={`flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg py-3 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden ${FOCUS}`}>
                {question}<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="pb-4 pr-6 text-sm leading-relaxed text-slate-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className={`flex flex-wrap items-center justify-between gap-3 ${CARD}`}>
        <div>
          <h2 className="font-bold text-ink">Having an issue?</h2>
          <p className="mt-1 text-sm text-slate-600">Tell us what happened. Include your payment reference if there is one. Never send an OTP or card details.</p>
        </div>
        <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Defence Pathshala wallet support")}`}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-ink hover:border-brass hover:bg-[#fbf6e4] ${FOCUS}`}>
          <Mail className="h-4 w-4" aria-hidden="true" /> Email us
        </a>
      </footer>
    </main>
  );
}
