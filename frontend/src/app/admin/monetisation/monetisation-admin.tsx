"use client";

import { useCallback, useEffect, useState } from "react";

type Product = { engine: "mock" | "afcat"; test_id: string; active: boolean; paid_from: string; purchases: number; grandfathered: number };
type Summary = {
  enabled: boolean;
  recharge: { orders_credited: number; orders_reversed: number; gross_paise: number; net_paise: number; paying_users: number; repeat_users: number; plan_mix: Record<string, number> };
  coins: Record<string, number>;
  products: Product[];
};
type Test = { id: string; title: string; code: string };
type Catalogue = { mock: Test[]; afcat: Test[] };

const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");
const field = "min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm";
const button = "min-h-10 rounded-lg bg-[#101b2b] px-4 text-sm font-bold text-white disabled:opacity-50";

async function call(path: string, body?: unknown) {
  const response = await fetch("/api/admin/monetisation/" + path, body === undefined ? { cache: "no-store" } : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  return { ok: response.ok, status: response.status, data: await response.json().catch(() => ({})) };
}

export default function MonetisationAdmin() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [paidFrom, setPaidFrom] = useState("");

  const load = useCallback(async () => {
    const [s, c] = await Promise.all([call("summary"), call("catalogue")]);
    if (s.ok) setSummary(s.data); else setNotice("Could not load the summary.");
    if (c.ok) setCatalogue(c.data);
  }, []);
  useEffect(() => {
    let live = true;
    Promise.all([call("summary"), call("catalogue")]).then(([s, c]) => {
      if (!live) return;
      if (s.ok) setSummary(s.data); else setNotice("Could not load the summary.");
      if (c.ok) setCatalogue(c.data);
    });
    return () => { live = false; };
  }, []);

  async function submit(path: string, body: Record<string, unknown>, form?: HTMLFormElement) {
    if (busy) return;
    setBusy(true); setNotice("");
    const r = await call(path, body);
    setBusy(false);
    setNotice(r.ok ? "Done: " + (r.data.result ?? "ok") : "Not done: " + (r.data.result ?? r.data.error ?? r.status));
    if (r.ok) { form?.reset(); await load(); }
  }
  const val = (f: HTMLFormElement, name: string) => String(new FormData(f).get(name) ?? "").trim();
  const num = (f: HTMLFormElement, name: string) => Number(val(f, name) || 0);

  const known = new Map((summary?.products ?? []).map((p) => [`${p.engine}:${p.test_id}`, p]));
  const rows = [
    ...(catalogue?.mock ?? []).map((t) => ({ ...t, engine: "mock" as const })),
    ...(catalogue?.afcat ?? []).map((t) => ({ ...t, engine: "afcat" as const })),
  ];

  return (
    <div className="space-y-6">
      <p role="status" aria-live="polite" className={notice ? "rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium" : "sr-only"}>{notice}</p>
      {!summary ? <div className="h-40 animate-pulse rounded-2xl bg-slate-100" /> : <>
        {!summary.enabled && <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm">The database switch is off: nothing is sold yet, so these figures are empty.</p>}
        <section aria-labelledby="rev-h" className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="rev-h" className="text-lg font-bold">Revenue (cash received)</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {[["Gross recharges", rupees(summary.recharge.gross_paise)], ["Net of reversals", rupees(summary.recharge.net_paise)],
              ["Paying users", summary.recharge.paying_users], ["Repeat payers", summary.recharge.repeat_users]].map(([k, v]) => (
              <div key={String(k)} className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">{k}</dt><dd className="mt-1 text-xl font-black tabular-nums">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-slate-500">Plan mix: {Object.entries(summary.recharge.plan_mix).map(([k, v]) => `${k} ${v}`).join(" · ") || "no recharges yet"}. Recharge cash is not all earned revenue: unspent coins are future service obligations (confirm treatment with your CA).</p>
        </section>
        <section aria-labelledby="coins-h" className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="coins-h" className="text-lg font-bold">Coins</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            {([["Purchased coins issued", "recharge_purchased_issued"], ["Bonus coins issued (recharge)", "recharge_bonus_issued"], ["Welcome coins issued", "signup_issued"],
              ["Purchased coins spent", "spent_purchased"], ["Bonus coins spent", "spent_promotional"],
              ["Outstanding purchased", "outstanding_purchased"], ["Outstanding bonus", "outstanding_promotional"]] as const).map(([k, key]) => (
              <div key={key} className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">{k}</dt><dd className="mt-1 text-xl font-black tabular-nums">{summary.coins[key] ?? 0}</dd></div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="cat-h" className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="cat-h" className="text-lg font-bold">Paid catalogue</h2>
          <p className="mt-1 text-sm text-slate-600">Every full mock is 40 coins. A learner with any attempt before the “paid from” time keeps access free. Choose when the mock turns paid, then add it.</p>
          <label className="mt-3 block text-sm font-semibold">Paid from
            <input type="datetime-local" value={paidFrom} onChange={(e) => setPaidFrom(e.target.value)} className={field + " mt-1 max-w-xs"} />
          </label>
          <ul className="mt-3 divide-y divide-slate-100">
            {rows.length === 0 ? <li className="py-2 text-sm text-slate-500">No published full mocks found.</li> : rows.map((t) => {
              const p = known.get(`${t.engine}:${t.id}`);
              const reason = () => window.prompt("Reason for this change (shown in the audit log):")?.trim() ?? "";
              const act = (active: boolean) => {
                const r = reason();
                if (r.length < 3) { setNotice("A reason is required."); return; }
                if (active && !paidFrom) { setNotice("Choose the paid-from time first."); return; }
                void submit("product", { engine: t.engine, testId: t.id, active, reason: r, paidFrom: new Date(active ? paidFrom : p?.paid_from ?? Date.now()).toISOString() });
              };
              return (
                <li key={`${t.engine}:${t.id}`} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span><span className="font-semibold">{t.title}</span> <span className="text-xs text-slate-500">{t.engine.toUpperCase()} · {t.code}</span>
                    {p && <span className="block text-xs text-slate-500">{p.active ? "Paid" : "Free (off)"} from {new Date(p.paid_from).toLocaleString("en-IN")} · {p.purchases} bought · {p.grandfathered} grandfathered</span>}</span>
                  <span className="flex gap-2">
                    <button className={button} disabled={busy} onClick={() => act(true)}>{p?.active ? "Reschedule" : "Make paid"}</button>
                    {p?.active && <button className="min-h-10 rounded-lg border border-slate-300 px-4 text-sm font-bold" disabled={busy} onClick={() => act(false)}>Make free</button>}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="sup-h" className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="sup-h" className="text-lg font-bold">Support actions (audited)</h2>
          <div className="mt-3 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget;
              void submit("adjust", { userId: val(f, "userId"), purchased: num(f, "purchased"), promotional: num(f, "promotional"), reason: val(f, "reason"), reference: "adj-" + crypto.randomUUID() }, f); }}>
              <h3 className="font-semibold">Adjust coins</h3>
              <input name="userId" required placeholder="Learner user id" className={field} />
              <input name="purchased" type="number" placeholder="Purchased ±" className={field} />
              <input name="promotional" type="number" placeholder="Bonus ±" className={field} />
              <input name="reason" required minLength={3} placeholder="Reason" className={field} />
              <button className={button} disabled={busy}>Apply</button>
            </form>
            <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget;
              void submit("refund", { userId: val(f, "userId"), engine: val(f, "engine"), testId: val(f, "testId"), reason: val(f, "reason") }, f); }}>
              <h3 className="font-semibold">Refund an unlock</h3>
              <input name="userId" required placeholder="Learner user id" className={field} />
              <select name="engine" className={field}><option value="mock">Generic mock</option><option value="afcat">AFCAT</option></select>
              <input name="testId" required placeholder="Test id" className={field} />
              <input name="reason" required minLength={3} placeholder="Reason" className={field} />
              <button className={button} disabled={busy}>Refund coins</button>
            </form>
            <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget;
              void submit("reverse", { order: val(f, "order"), reason: val(f, "reason") }, f); }}>
              <h3 className="font-semibold">Reverse a recharge</h3>
              <input name="order" required placeholder="order_…" className={field} />
              <input name="reason" required minLength={3} placeholder="Reason (refund / chargeback)" className={field} />
              <button className={button} disabled={busy}>Reverse coins</button>
              <p className="text-xs text-slate-500">Refused if the coins were already spent. Refund policy for those cases is a legal decision.</p>
            </form>
            <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget;
              void submit("reconcile", { order: val(f, "order"), reason: val(f, "reason") }, f); }}>
              <h3 className="font-semibold">Credit a paid order</h3>
              <input name="order" required placeholder="order_…" className={field} />
              <input name="reason" required minLength={3} placeholder="Reason (callback or webhook missed)" className={field} />
              <button className={button} disabled={busy}>Check and credit</button>
              <p className="text-xs text-slate-500">Asks Razorpay for the order&apos;s captured payment and credits it once. Safe to repeat.</p>
            </form>
          </div>
        </section>
      </>}
    </div>
  );
}
