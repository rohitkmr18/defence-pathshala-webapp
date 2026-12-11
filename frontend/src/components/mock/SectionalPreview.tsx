"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Clock3, Layers3, ListChecks, Target } from "lucide-react";

const maths = ["Algebra", "Analytical Geometry", "Differential Calculus", "Integral Calculus and Differential Equations", "Matrices and Determinants", "Probability", "Statistics", "Trigonometry", "Vector Algebra"] as const;
const history = ["Ancient History", "Medieval History", "Modern History", "Art & Culture", "World History"] as const;
const science = ["Physics", "Chemistry", "Biology"] as const;
const bankScience = [...science, "ICT & Computing", "Space Technology & Astronomy", "Defence Technology"] as const;
const exams = ["NDA", "CDS", "CAPF (AC)", "AFCAT"] as const;
type Exam = typeof exams[number];
type PoolStock = { exam: string; subject: string; topic: string; kind: "mixed" | "topic"; total: number; available: number };
type History = { attemptId: string; exam: string; subject: string; topic: string; count: number; completed: boolean };
type Stock = { history?: History[]; balance: number; pools: PoolStock[]; canStart?: boolean };
type Pool = { category: string; mixed?: boolean; topics?: readonly string[] };
type Paper = { label: string; subject?: string; pools: readonly Pool[] };
const mixed = (category: string): Pool => ({ category, mixed: true });
const bankGk: readonly Pool[] = [mixed("Geography"), mixed("Polity"), { category: "History", mixed: true, topics: history }, { category: "Science & Technology", mixed: true, topics: bankScience }];
const catalogue: Record<Exam, readonly Paper[]> = {
  NDA: [
    { label: "Mathematics", pools: maths.map((category) => ({ category })) },
    { label: "General Ability Test (GAT)", subject: "GK", pools: [mixed("Geography"), mixed("Polity"), mixed("Economy"), mixed("Environment"), mixed("International Relations"), { category: "Science & Technology", mixed: true, topics: science }] },
  ],
  CDS: [{ label: "General Knowledge", pools: bankGk }],
  "CAPF (AC)": [{ label: "Paper I", pools: bankGk }],
  AFCAT: [{ label: "AFCAT", pools: ["English", "Numerical Ability", "General Knowledge", "Reasoning"].map(mixed) }],
};

export default function SectionalPreview() {
  const [exam, setExam] = useState<Exam>("NDA");
  const [paperIndex, setPaperIndex] = useState(0);
  const [category, setCategory] = useState("");
  const [topic, setTopic] = useState("");
  const [choice, setChoice] = useState<number | null>(null);
  const [requestBusy, setRequestBusy] = useState(false);
  const requestInFlight = useRef(false);
  const [notice, setNotice] = useState("");
  const [recharge, setRecharge] = useState(false);
  const [inventory, setInventory] = useState<Stock | "guest" | "offline" | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/sectionals", { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (response.status === 401) return "guest" as const;
        if (!response.ok) return "offline" as const;
        const raw = await response.json() as Stock;
        return Array.isArray(raw.pools) && Number.isFinite(raw.balance) ? raw : "offline" as const;
      })
      .then(value => { if (!controller.signal.aborted) setInventory(value); })
      .catch(() => { if (!controller.signal.aborted) setInventory("offline"); });
    return () => controller.abort();
  }, []);
  const papers = catalogue[exam];
  const paper = papers[paperIndex];
  const pool = paper.pools.find((entry) => entry.category === category);
  const examCode = exam === "CAPF (AC)" ? "CAPF" : exam;
  const subjectLabel = exam === "NDA" && paperIndex === 0 ? "Mathematics" : category;
  const topicLabel = topic === "Biology" ? "Biology/Life Sciences" : topic === "Defence Technology" ? "Defence & Military Technology" : topic;
  const stock = inventory && typeof inventory === "object" && pool ?
    inventory.pools.find(row => row.exam === examCode && row.subject === subjectLabel &&
      row.topic === (topicLabel || category) && row.kind === (pool.mixed && !topicLabel ? "mixed" : "topic")) : undefined;
  const sizes = [{ questions: 25, coins: 10 }, { questions: 50, coins: 15 }]
    .filter(({ questions }) => stock && stock.available >= questions / 25);
  const canStart = !!(inventory && typeof inventory === "object" && inventory.canStart);
  const price = choice === 25 ? 10 : 15;
  const confirmed = stock && choice !== null && stock.available >= choice / 25;
  function clearPurchase() { setChoice(null); setNotice(""); setRecharge(false); }
  async function start() {
    if (!stock || !confirmed || !canStart || requestInFlight.current) return;
    const key = "dp-sectional-start:" + JSON.stringify([stock.exam, stock.subject, stock.topic, stock.kind, choice]);
    requestInFlight.current = true; setRequestBusy(true); setNotice(""); setRecharge(false);
    try {
      const requestId = sessionStorage.getItem(key) ?? crypto.randomUUID();
      sessionStorage.setItem(key, requestId);
      const response = await fetch("/api/sectionals", { method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({requestId, exam:stock.exam,subject:stock.subject,topic:stock.topic,kind:stock.kind,count:choice,price,confirmSpend:true}) });
      const data = await response.json() as {status?:string;attemptId?:string};
      if (response.ok && typeof data.attemptId === "string") {
        sessionStorage.removeItem(key);
        window.location.assign("/mock-tests/sectional/" + encodeURIComponent(data.attemptId));
        return;
      }
      if (data.status === "insufficient") { setRecharge(true); setNotice("Your wallet doesn’t have enough coins for this size."); }
      else if (data.status === "exhausted") setNotice("There are no unused questions for this size. Refresh to see the latest availability.");
      else setNotice("Could not confirm the start. Retry here so the same request is used.");
    } catch { setNotice("Could not confirm the start. Retry here so the same request is used."); }
    finally { requestInFlight.current=false; setRequestBusy(false); }
  }
  const status = inventory === "guest" ? "Sign in to see which sets you can start." :
    !category ? "Choose a practice area to see available sizes." :
    inventory === null ? "Checking available sets…" :
    inventory === "offline" || !stock ? "This practice area is not available yet." :
    stock.available === 0 ? "You’ve attempted all available sets in this practice area." :
    canStart ? "Choose a size, then confirm the coin charge." : "Pricing preview. Starting and spending coins are disabled until the test player is ready.";

  return <>
    <header className="relative isolate overflow-hidden rounded-3xl bg-ink px-5 py-6 text-white shadow-lg shadow-slate-900/10 sm:px-8 sm:py-8">
      <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-brass-soft">Targeted practice</div>
      <h1 className="mt-2 max-w-xl text-[1.8rem] font-black leading-tight tracking-tight sm:text-4xl">Turn a weak topic into marks</h1>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-200 sm:text-base">Practise a whole subject or focus on one topic. Use the timed set to see what’s slowing you down and decide what to revise next.</p>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-200">
        <span className="inline-flex items-center gap-2"><Clock3 aria-hidden className="size-4 text-brass-soft" /> Timed practice</span>
        <span className="inline-flex items-center gap-2"><ListChecks aria-hidden className="size-4 text-brass-soft" /> Fixed question sets</span>
        <span className="inline-flex items-center gap-2"><Target aria-hidden className="size-4 text-brass-soft" /> Post-test analysis</span>
      </div>
    </header>
    <section aria-labelledby="sectional-select-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-ink p-2.5 text-brass-soft"><Layers3 aria-hidden className="size-5" /></span>
        <div><h2 id="sectional-select-title" className="text-lg font-black text-slate-900">Choose what to practise</h2><p className="mt-1 text-sm text-slate-600">The choices below follow your exam’s paper structure.</p></div>
      </div>
      <fieldset disabled={requestBusy} className="mt-5 grid gap-4 sm:grid-cols-2">
        <Choice label="Exam" value={exam} onChange={(v) => { clearPurchase(); setExam(v as Exam); setPaperIndex(0); setCategory(""); setTopic(""); }}>
          {exams.map((name) => <option key={name}>{name}</option>)}
        </Choice>
        <Choice label="Paper" value={String(paperIndex)} onChange={(v) => { clearPurchase(); setPaperIndex(Number(v)); setCategory(""); setTopic(""); }}>
          {papers.map(({ label }, i) => <option value={i} key={label}>{label}</option>)}
        </Choice>
        {paper.subject && <Choice label="Subject" value={paper.subject} onChange={() => {}}><option>{paper.subject}</option></Choice>}
        <Choice label={paper.subject ? "Topic" : "Subject"} value={category} onChange={(v) => { clearPurchase(); setCategory(v); setTopic(""); }}>
          <option value="" disabled>Select a practice area</option>
          {paper.pools.map(({ category: name }) => <option key={name}>{name}</option>)}
        </Choice>
        {pool?.topics && <Choice label={exam === "NDA" ? "Science discipline" : "Topic"} value={topic} onChange={v=>{clearPurchase();setTopic(v);}}>
          {pool.mixed && <option value="">{pool.category} · mixed</option>}
          {pool.topics.map((name) => <option key={name}>{name}</option>)}
        </Choice>}
      </fieldset>
      <div className="mt-6 border-t border-slate-200 pt-5">
        {sizes.length > 0 && <div className="grid gap-3 sm:grid-cols-2">
          {sizes.map(({ questions, coins }) => (
            <button key={questions} type="button" disabled={!canStart||requestBusy} aria-pressed={choice===questions}
              onClick={()=>{clearPurchase();setChoice(questions);}} className={`min-h-14 rounded-2xl border p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${choice===questions?"border-blue-700 bg-blue-50":"border-slate-200 bg-slate-50"}`}>
              <span className="block font-bold text-slate-900">{questions} questions</span>
              <span className="mt-0.5 block text-sm text-slate-600">{coins} coins</span>
            </button>
          ))}
        </div>}
        {canStart && confirmed && <button type="button" disabled={requestBusy} onClick={()=>void start()} className="mt-4 min-h-12 rounded-xl bg-ink px-5 text-sm font-bold text-white disabled:opacity-50">{requestBusy?"Opening test…":"Start for "+price+" coins"}</button>}
        {notice && <p role="alert" className="mt-3 text-sm text-slate-800">{notice}</p>}
        {recharge && <Link href="/dashboard/wallet" className="mt-2 inline-block text-sm font-bold text-blue-700 underline">Recharge your wallet</Link>}
        <p className={`${sizes.length ? "mt-4" : ""} text-sm text-slate-600`} role="status">{status}</p>
      </div>
    </section>
    {inventory && typeof inventory === "object" && Array.isArray(inventory.history) && inventory.history.length > 0 && (
      <section aria-labelledby="sectional-history-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 id="sectional-history-title" className="text-lg font-black text-slate-900">Your sectional tests</h2>
        <ul className="mt-2 divide-y divide-slate-200">
          {inventory.history.map((run) => <li key={run.attemptId} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><p className="font-bold text-slate-900">{run.subject}{run.topic !== run.subject ? " · " + run.topic : ""}</p>
              <p className="text-sm text-slate-600">{run.exam} · {run.count} questions</p></div>
            <Link className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-3 text-sm font-bold text-slate-900 hover:bg-slate-50"
              href={`/mock-tests/sectional/${encodeURIComponent(run.attemptId)}`}>{run.completed ? "See analysis" : "Resume test"}</Link>
          </li>)}
        </ul>
      </section>
    )}
  </>;
}

function Choice({ label, value, onChange, children }: {
  label: string; value: string; onChange: (value: string) => void; children: React.ReactNode;
}) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-slate-800">
    {label}
    <select className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 pr-8 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700" value={value} onChange={(e) => onChange(e.target.value)}>
      {children}
    </select>
  </label>;
}
