"use client";
import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { authUrl } from "@/lib/auth-redirect";
const subjects = [
  {
    sku: "physics",
    title: "Physics",
    intro:
      "Read motion graphs, trace light through lenses and solve circuits. Includes both NDA and CDS / CAPF / AFCAT paths.",
    stats: "31 lessons · 54 min · 495–497 MCQs",
    modules: [
      "Mechanics I",
      "Mechanics II",
      "Optics",
      "Electricity and magnetism",
      "Waves and sound",
      "Heat and matter",
      "Measurement and modern physics",
    ],
  },
  {
    sku: "biology",
    title: "Biology",
    intro:
      "Follow blood through the heart, work through inheritance problems and trace energy through food webs.",
    stats: "29 lessons · 51 min · 449 MCQs",
    modules: [
      "Cells and tissues",
      "Human physiology",
      "Coordination",
      "Nutrition and immunity",
      "Plants",
      "Inheritance and evolution",
      "Diversity and ecology",
      "Applications and ethics",
    ],
  },
];
type Status = {
  enabled: boolean;
  history: { sku: string; paid: string; expires: string }[];
};
type Checkout = new (opts: Record<string, unknown>) => { open: () => void };
async function post(action: string, body: object = {}) {
  const r = await fetch("/api/learn/store", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...body }),
  });
  if (!r.ok) throw Error("Unavailable");
  return r.json();
}
async function load() {
  const w = window as Window & { Razorpay?: Checkout };
  if (!w.Razorpay)
    await new Promise<void>((ok, no) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      const timer = setTimeout(() => no(Error("timeout")), 12000);
      script.onload = () => {
        clearTimeout(timer);
        ok();
      };
      script.onerror = () => {
        clearTimeout(timer);
        no(Error("checkout"));
      };
      document.head.append(script);
    });
  if (!w.Razorpay) throw Error("checkout");
  return w.Razorpay;
}
export default function Catalogue({
  guest,
  ids,
  player,
}: {
  guest: boolean;
  ids: string[];
  player: (url: string) => ReactNode;
}) {
  const [status, set] = useState<Status>(),
    [sample, show] = useState<{ sku: string; url: string }>(),
    [busy, wait] = useState(false),
    [msg, say] = useState("");
  useEffect(() => {
    if (!guest)
      void post("status")
        .then(set)
        .catch(() => say("Checkout status unavailable."));
  }, [guest]);
  async function preview(sku: string, kind: string) {
    wait(true);
    say("");
    try {
      show({ sku, url: (await post("sample", { sku, kind })).url });
    } catch {
      say("Preview unavailable. Please retry.");
    } finally {
      wait(false);
    }
  }
  async function order(sku: string) {
    wait(true);
    say("");
    try {
      const R = await load(),
        o = await post("order", { sku });
      new R({
        key: o.key,
        order_id: o.order,
        amount: o.amount,
        currency: "INR",
        name: "Defence Pathshala",
        description: sku + " · 180 days",
        modal: { ondismiss: () => wait(false) },
        handler: async (r: Record<string, string>) => {
          try {
            await post("verify", {
              sku,
              order: o.order,
              payment: r.razorpay_payment_id,
              signature: r.razorpay_signature,
            });
            window.location.reload();
          } catch {
            say(
              "Payment confirmation pending. Refresh your courses before trying again.",
            );
            wait(false);
          }
        },
      }).open();
    } catch {
      say("Could not open test checkout. Refresh and retry.");
      wait(false);
    }
  }
  return (
    <section className="space-y-5 py-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
          Defence Pathshala · Learn
        </p>
        <h2 className="mt-2 text-3xl font-bold">Explore courses</h2>
        <p className="mt-2 text-slate-600">
          Try the first video free. Each course includes revision sheets,
          practice quizzes and a final assessment.
        </p>
      </div>
      {msg && <p role="status">{msg}</p>}
      <div className="grid gap-5 lg:grid-cols-2">
        {subjects.map((s) => {
          const owned = ids.some((id) => id.startsWith(s.sku + "-review"));
          return (
            <article
              key={s.sku}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm"
            >
              <div
                className={
                  "rounded-xl p-5 text-white " +
                  (s.sku === "biology" ? "bg-emerald-950" : "bg-slate-900")
                }
              >
                <p className="text-xs font-bold uppercase tracking-widest text-amber-200">
                  {s.modules.length} modules
                </p>
                <h3 className="my-2 text-3xl font-bold">{s.title}</h3>
                <p className="text-sm">{s.stats}</p>
              </div>
              <p>{s.intro}</p>
              <div className="flex flex-wrap gap-3 text-sm font-bold text-emerald-800">
                {["trailer", "lesson"].map((kind) => (
                  <button
                    className="rounded-lg border p-3"
                    key={kind}
                    disabled={busy}
                    onClick={() => preview(s.sku, kind)}
                  >
                    {kind === "lesson" ? "Free first lesson" : "Watch trailer"}
                  </button>
                ))}
              </div>
              {sample?.sku === s.sku && player(sample.url)}
              <details>
                <summary className="cursor-pointer font-semibold">
                  Course outline
                </summary>
                <ol className="list-decimal space-y-2 px-6 py-3">
                  {s.modules.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ol>
              </details>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <strong>₹299 · 180 days</strong>
                {owned ? (
                  <span className="text-emerald-800">In My courses</span>
                ) : guest ? (
                  <Link
                    className="font-bold text-emerald-800"
                    href={authUrl("/auth/login", "/learn/courses")}
                  >
                    Sign in →
                  </Link>
                ) : (
                  <button
                    className="rounded-xl bg-slate-900 px-4 py-3 text-white disabled:bg-slate-500"
                    disabled={!status?.enabled || busy}
                    onClick={() => order(s.sku)}
                  >
                    {status?.enabled ? "Test checkout" : "Checkout unavailable"}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {status?.history.length ? (
        <details>
          <summary>Purchase history</summary>
          {status.history.map((p) => (
            <p key={p.sku + p.paid}>
              {p.sku} · ₹299 · {new Date(p.paid).toLocaleDateString("en-IN")} ·
              Access ends {new Date(p.expires).toLocaleDateString("en-IN")}
            </p>
          ))}
        </details>
      ) : null}
    </section>
  );
}
