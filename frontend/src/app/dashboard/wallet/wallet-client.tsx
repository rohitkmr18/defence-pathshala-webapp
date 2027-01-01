"use client";

import Link from "@/components/common/AppLink";
import { CDS_DIAGNOSTIC_HREF, isCdsDiagnosticPreset } from "@/lib/mock/cds-diagnostic";
import { ArrowLeft, ChevronDown, Coins, Mail } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/contact";
import { recordRechargeCheckout, recordRechargeStage, recordWelcomeCoins } from "@/lib/mock/paid-growth-events";
import { failedPaymentNotice, failureCodes } from "@/lib/wallet/checkout-event";
import { UPI_FIRST_CONFIG } from "@/lib/wallet/checkout-display";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { welcomeCoinMocksHref } from "@/lib/auth-redirect";
import { FULL_MOCK_COINS, mockIntentHref, parsePaidMockIntent } from "@/lib/mock/paid-mock-intent";
import WalletIntentCard from "./WalletIntentCard";
import { isUuid } from "@/lib/wallet/validate";
import { hasMockAccess, notifyWalletChanged, readWalletSnapshot as read, type WalletProduct } from "@/lib/wallet/client";
import { aboutRupees, cheapestPack } from "@/lib/wallet/rupee-hint";

type State = Awaited<ReturnType<typeof read>>;
type Product = WalletProduct;
type Plan = State["plans"][number];
type CheckoutResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (o: Record<string, unknown>) => { open(): void; on(e: string, cb: (response?: unknown) => void): void };

const KIND: Record<string, string> = {
  signup: "Welcome bonus", recharge: "Recharge", purchase: "Mock unlocked", refund: "Refund",
  reversal: "Recharge reversed", admin_adjust: "Adjustment by support",
};
const openHref = (p: Product) => (p.engine === "afcat" ? "/afcat/lab" : "/mock-tests");
const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");
// Presentation only: derived from the plan the server already sent; never used for charging.
const perCoin = (paise: number, coins: number) => "₹" + (paise / 100 / Math.max(1, coins)).toFixed(2);
/** Only the learner's own name and e-mail, as the server sent them, are passed to Razorpay. */
function checkoutPrefill(value: unknown) {
  const p = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const pick = (k: "name" | "email") => typeof p[k] === "string" && p[k] ? { [k]: p[k] as string } : {};
  return { ...pick("name"), ...pick("email") };
}
const FOCUS = "focus-visible:outline-[#8a6d12]!";
const CARD = "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(10,22,40,.04)] sm:p-6";
const PRIMARY = `min-h-11 rounded-xl bg-ink px-4 text-sm font-bold text-white transition hover:bg-ink-3 active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

const COIN_FAQS = [
  ["How do I get coins?", "Claim the one-time welcome bonus if you’re eligible, or choose a recharge pack. Razorpay opens only after you select a pack."],
  ["What does a full mock unlock?", `A full mock costs ${FULL_MOCK_COINS} coins. Once unlocked, retake that same paper without another charge and open the analysis from your completed attempt. If you attempted a paper before it became paid, that paper stays open to you.`],
  ["Do coins expire or transfer?", "No. Coins do not expire. They work only on Defence Pathshala and cannot be withdrawn, transferred or exchanged for cash. Bonus coins are spent first."],
  ["My payment went through but the coins are missing. What now?", "Check your transaction history before trying again. If coins are still missing or an unlock fails, email support with your payment reference so we can resolve it or issue a refund. Change-of-mind refunds are not offered after credit, without affecting your legal rights."],
] as const;

async function post(action: string, body: unknown) {
  const response = await fetch("/api/wallet/" + action, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  return { status: response.status, data: await response.json().catch(() => ({})) };
}
/** Best effort: tell the server how a checkout ended without a payment. Never blocks the learner. */
function recordCheckoutEnd(order: string, stage: "dismissed" | "payment_failed", response?: unknown) {
  try {
    void fetch("/api/wallet/checkout_end", {
      method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
      body: JSON.stringify({ order, stage, ...(stage === "payment_failed" ? failureCodes(response) : {}) }),
    }).catch(() => undefined);
  } catch { /* Telemetry only. */ }
}
function loadCheckout(): Promise<RazorpayCtor> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    const timer = window.setTimeout(fail, 10000);
    function fail() {
      window.clearTimeout(timer);
      s.onload = null;
      s.onerror = null;
      s.remove();
      reject(Error("checkout"));
    }
    s.onload = () => {
      if (!w.Razorpay) { fail(); return; }
      window.clearTimeout(timer);
      resolve(w.Razorpay);
    };
    s.onerror = fail;
    document.head.appendChild(s);
  });
}

export default function WalletClient({ attemptHistory }: { attemptHistory?: ReactNode }) {
  const [state, setState] = useState<State>();
  const [closed, setClosed] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const params = useSearchParams();
  const intent = parsePaidMockIntent(params.get("intent"));
  const legacyUnlock = params.get("unlock") ?? "";
  const [legacyEngine, legacyId] = legacyUnlock.split(":");
  const hasLegacyFocus = !intent && (legacyEngine === "mock" || legacyEngine === "afcat")
    && isUuid(legacyId) && legacyUnlock === legacyEngine + ":" + legacyId;
  const selectedEngine = intent?.kind === "full" ? (intent.paper === "afcat-full" ? "afcat" : "mock") : hasLegacyFocus ? legacyEngine as Product["engine"] : undefined;
  const selectedId = intent?.kind === "full" ? intent.testId : hasLegacyFocus ? legacyId.toLowerCase() : undefined;
  const loadWallet = useCallback(() => read(undefined, selectedEngine && selectedId
    ? { product: { engine: selectedEngine, id: selectedId } } : undefined), [selectedEngine, selectedId]);
  const fromMocks = welcomeCoinMocksHref(params.get("from"));
  const fromDiagnostic = isCdsDiagnosticPreset(params.get("from"));
  const backHref = intent ? mockIntentHref(intent) : fromDiagnostic ? CDS_DIAGNOSTIC_HREF : fromMocks ?? "/mock-tests";
  const backLabel = intent ? "Back to selected test" : fromDiagnostic ? "Back to your CDS 25-question diagnostic" : "Back to mocks";
  const backLink = <Link href={backHref} className={`inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-ink hover:border-brass ${FOCUS}`}>
    <ArrowLeft aria-hidden="true" className="size-4" /> {backLabel}
  </Link>;
  const busyRef = useRef(false);

  const refresh = useCallback(async () => {
    try { setState(await loadWallet()); setClosed(false); setNotice((n) => (n === "Wallet unavailable. Try again shortly." ? "" : n)); }
    catch (e) {
      if (e instanceof Error && e.message === "closed") setClosed(true);
      else setNotice("Wallet unavailable. Try again shortly.");
    }
  }, [loadWallet]);
  useEffect(() => {
    let live = true;
    loadWallet().then((v) => { if (live) setState(v); }).catch((e) => {
      if (!live) return;
      if (e instanceof Error && e.message === "closed") setClosed(true);
      else setNotice("Wallet unavailable. Try again shortly.");
    });
    return () => { live = false; };
  }, [loadWallet]);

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
    if (status === 200) recordWelcomeCoins(data.result);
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
    const measure = (stage: Parameters<typeof recordRechargeStage>[0]) =>
      recordRechargeStage(stage, plan.amount_paise, Boolean(intent));
    measure("pack_selected");
    let Razorpay: RazorpayCtor;
    try { Razorpay = await loadCheckout(); }
    catch {
      measure("script_unavailable");
      setNotice("Razorpay couldn’t load. No payment was started. Check your connection and try again.");
      return;
    }
    const created = await post("order", { plan: plan.code }).catch(() => null);
    if (!created || created.status !== 201) {
      measure("order_unavailable");
      setNotice("Recharge is not available right now.");
      return;
    }
    try { await new Promise<void>((resolve) => {
      let verificationStarted = false;
      const rzp = new Razorpay({
        key: created.data.keyId, order_id: created.data.order, amount: created.data.amount, currency: "INR",
        name: "Defence Pathshala", description: `${plan.purchased + plan.promotional} coins`,
        theme: { color: "#101b2b" }, prefill: checkoutPrefill(created.data.prefill), config: UPI_FIRST_CONFIG,
        handler: async (r: CheckoutResponse) => {
          if (verificationStarted) return;
          verificationStarted = true;
          try {
            const v = await post("verify", { order: r.razorpay_order_id, payment: r.razorpay_payment_id, signature: r.razorpay_signature });
            const credited = v.status === 200 && ["credited", "already_credited"].includes(v.data.result);
            measure(credited ? "verified" : "verification_pending");
            setNotice(credited ? "Coins added to your wallet."
              : "We couldn’t confirm your recharge yet. Check your wallet history before trying again.");
          } catch {
            measure("verification_pending");
            setNotice("We couldn’t confirm your recharge yet. Check your wallet history before trying again.");
          } finally { resolve(); }
        },
        modal: { ondismiss: () => {
          if (verificationStarted) return;
          measure("dismissed");
          recordCheckoutEnd(created.data.order, "dismissed");
          setNotice(intent ? "Checkout closed. Your mock selection is saved." : "Checkout closed. Check your wallet history before trying again.");
          resolve();
        } },
      });
      rzp.on("payment.failed", (response) => {
        if (verificationStarted) return;
        measure("payment_failed");
        recordCheckoutEnd(created.data.order, "payment_failed", response);
        setNotice(failedPaymentNotice(response));
      });
      rzp.open();
      recordRechargeCheckout(created.data.amount, created.data.order);
    }); } catch {
      measure("launch_error");
      setNotice("Razorpay couldn’t open. Check your wallet history before trying again.");
    }
  });

  if (closed) {
    return (
      <main className="mx-auto max-w-2xl p-6 sm:p-10">
        <div className="mb-3">{backLink}</div>
        <h1 className="text-2xl font-black text-slate-900">Wallet</h1>
        <p className="dp-description mt-2 text-slate-600">The coin wallet has not opened yet. Everything you use today stays free.</p>
      </main>
    );
  }
  const total = state ? state.balance.purchased + state.balance.promotional : 0;
  const packRate = cheapestPack(state?.plans);
  const legacyProduct = hasLegacyFocus ? state?.products.find(p => p.engine === selectedEngine && p.test_id === selectedId) : undefined;
  const legacyShortfall = legacyProduct ? Math.max(0, legacyProduct.coin_price - total) : 0;

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-5 sm:space-y-5 sm:px-6 sm:py-8">
      <header>
        <div className="mb-3">{backLink}</div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6d12]">Defence Pathshala</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-ink">Wallet</h1>
        <p className="dp-description mt-2 text-sm text-slate-600">All PYQs in Decode and Drill and daily Current Affairs stay free. Coins unlock full mocks and sectional tests.</p>
      </header>
      <p role="status" aria-live="polite" className={notice ? "rounded-xl border border-brass/40 bg-[#fbf6e4] px-4 py-3 text-sm font-medium text-ink" : "sr-only"}>{notice}</p>
      {intent && <WalletIntentCard intent={intent} snapshot={state} step={params.get("step")} />}
      {hasLegacyFocus && state && (
        <section aria-labelledby="wallet-legacy-selection" className={CARD}>
          <h2 id="wallet-legacy-selection" className="text-xl font-bold tracking-tight text-ink">{legacyProduct?.title ?? "Your selected mock"}</h2>
          {!legacyProduct ? <p className="mt-1 text-sm text-slate-600">This selection is no longer available. Go back to mocks to choose a paper.</p>
            : hasMockAccess(legacyProduct.access) ? (
              <Link href={openHref(legacyProduct)} className="mt-2 inline-flex min-h-11 items-center font-semibold text-blue-700 underline">Return to your mock</Link>
            ) : (
              <>
                <p className="mt-1 text-sm text-slate-600">{legacyProduct.coin_price} coins to unlock{legacyShortfall > 0 ? ` · ${legacyShortfall} coins short` : ""}</p>
                {legacyShortfall > 0 ? <a href="#recharge-h" className="inline-flex min-h-11 items-center font-semibold text-blue-700 underline">See recharge packs</a>
                  : <button onClick={() => unlock(legacyProduct)} disabled={!!busy} className={`mt-3 w-full sm:w-auto ${PRIMARY}`}>
                    {busy === "unlock:" + legacyProduct.test_id ? "Unlocking…" : `Unlock for ${legacyProduct.coin_price} coins`}
                  </button>}
              </>
            )}
        </section>
      )}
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
              {state.signup_bonus_coins ? `Claim your ${state.signup_bonus_coins} welcome coins` : "Claim your welcome coins"}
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
            <p className="mt-1 text-xs text-slate-600">Pay by UPI, card or net banking on Razorpay. We fill in your name and e-mail; Razorpay may ask for your phone number.</p>
          </div>
        </div>
        {!state ? <p className="mt-3 text-sm text-slate-600">Loading recharge packs…</p> : state.plans.length === 0 ? <p className="mt-3 text-sm text-slate-600">Recharge is not open yet.</p> : (
          <>
            {!state.checkout && <p className="mt-3 text-sm text-slate-600">You can compare packs. Checkout is currently unavailable.</p>}
            <ul className="mt-4 grid gap-3">
              {[...state.plans].sort((a, b) => a.amount_paise - b.amount_paise).map((plan) => {
                const recommended = plan.code === "POPULAR";
                const coins = plan.purchased + plan.promotional;
                return (
                  <li key={plan.code} className={`flex flex-col rounded-2xl border p-4 ${recommended ? "border-brass bg-[#fbf6e4] ring-1 ring-brass/60" : "border-slate-200 bg-[#fcfbf8]"}`}>
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                      <div className="min-w-0">
                        {recommended && <span className="inline-block rounded-full bg-brass-soft px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-ink">Recommended</span>}
                        <p className="mt-1 text-2xl font-black tabular-nums tracking-tight text-ink sm:text-3xl">{rupees(plan.amount_paise)}</p>
                        <p className="mt-1 text-xs text-slate-600">≈ {perCoin(plan.amount_paise, coins)} per coin</p>
                      </div>
                      <div className="text-right">
                        <p className="flex items-center justify-end gap-1.5 text-3xl font-black tabular-nums leading-none tracking-tight text-ink sm:text-4xl">
                          <Coins aria-hidden="true" className="size-6 shrink-0 text-[#8a6d12]" /> <span>{coins}<span className="sr-only"> coins</span></span>
                        </p>
                        <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[#755a0d]" aria-hidden="true">Coins</p>
                        <p className="mt-0.5 text-xs text-slate-600">{plan.purchased} purchased + {plan.promotional} bonus</p>
                      </div>
                    </div>
                    <button onClick={() => recharge(plan)} disabled={!!busy || !state.checkout}
                      className={`mt-4 w-full ${PRIMARY}`}>
                      {busy === "plan:" + plan.code ? "Opening…" : state.checkout ? `Recharge for ${rupees(plan.amount_paise)}` : "Checkout unavailable"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="mock-rates-h" className={CARD}>
        <h2 id="mock-rates-h" className="text-xl font-bold tracking-tight text-ink">What your coins unlock</h2>
        <dl className="mt-3 grid gap-2 text-sm">
          {([["Full mock", FULL_MOCK_COINS], ["Sectional test · 25 questions", 10], ["Sectional test · 50 questions", 15]] as const).map(([label, coins]) => {
            const approx = aboutRupees(coins, packRate);
            return <div key={label} className="flex flex-wrap items-center justify-between gap-x-2 rounded-xl bg-slate-50 px-3 py-2.5">
              <dt className="font-semibold text-ink">{label}</dt>
              <dd className="flex shrink-0 items-center gap-1 font-bold tabular-nums text-[#755a0d]"><Coins className="size-4" aria-hidden="true" /> {coins} coins{approx && <span className="font-semibold text-slate-600"> · {approx}</span>}</dd>
            </div>;
          })}
        </dl>
        {packRate && <p className="mt-3 text-xs leading-relaxed text-slate-600">Rupee figures use the {perCoin(packRate.amountPaise, packRate.coins)}-per-coin rate of the {rupees(packRate.amountPaise)} pack. Bigger packs cost less per coin.</p>}
        <p className="mt-3 text-xs leading-relaxed text-slate-600">Standard rates for new unlocks. Retaking an unlocked mock or saved sectional set costs no extra coins. Grandfathered full mocks and eligible admin attempts aren’t charged.</p>
      </section>

      {attemptHistory}

      {state && <>
        <section aria-labelledby="hist-h" className={CARD}>
          <h2 id="hist-h" className="text-lg font-bold tracking-tight text-ink">Transaction history</h2>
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
        <p className="dp-description mt-1 text-sm text-slate-600">Coins unlock premium full mocks and sectional tests. Decode and Drill PYQs and daily Current Affairs stay free.</p>
        <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
          {COIN_FAQS.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className={`flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg py-3 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden ${FOCUS}`}>
                {question}<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="dp-description pb-4 pr-6 text-sm leading-relaxed text-slate-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className={`flex flex-wrap items-center justify-between gap-3 ${CARD}`}>
        <div>
          <h2 className="font-bold text-ink">Having an issue?</h2>
          <p className="dp-description mt-1 text-sm text-slate-600">Tell us what happened. Include your payment reference if there is one. Never send an OTP or card details.</p>
        </div>
        <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Defence Pathshala wallet support")}`}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-ink hover:border-brass hover:bg-[#fbf6e4] ${FOCUS}`}>
          <Mail className="h-4 w-4" aria-hidden="true" /> Email us
        </a>
      </footer>
    </main>
  );
}
