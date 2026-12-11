"use client";

import { useEffect, useState } from "react";
import { Clock3, Layers3, ListChecks, Target } from "lucide-react";

const maths = ["Algebra", "Analytical Geometry", "Differential Calculus", "Integral Calculus and Differential Equations", "Matrices and Determinants", "Probability", "Statistics", "Trigonometry", "Vector Algebra"] as const;
const history = ["Ancient History", "Medieval History", "Modern History", "Art & Culture", "World History"] as const;
const science = ["Physics", "Chemistry", "Biology"] as const;
const bankScience = [...science, "ICT & Computing", "Space Technology & Astronomy", "Defence Technology"] as const;
const exams = ["NDA", "CDS", "CAPF (AC)", "AFCAT"] as const;
type Exam = typeof exams[number];
type PoolStock = { exam: string; subject: string; topic: string; kind: "mixed" | "topic"; total: number; available: number };
type Stock = { balance: number; pools: PoolStock[] };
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
  const status = inventory === "guest" ? "Sign in to see which sets you can start." :
    !category ? "Choose a practice area to see available sizes." :
    inventory === null ? "Checking available sets…" :
    inventory === "offline" || !stock ? "This practice area is not available yet." :
    stock.available === 0 ? "You’ve attempted all available sets in this practice area." :
    "Pricing preview. Starting and spending coins are disabled until the test player is ready.";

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
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Choice label="Exam" value={exam} onChange={(v) => { setExam(v as Exam); setPaperIndex(0); setCategory(""); setTopic(""); }}>
          {exams.map((name) => <option key={name}>{name}</option>)}
        </Choice>
        <Choice label="Paper" value={String(paperIndex)} onChange={(v) => { setPaperIndex(Number(v)); setCategory(""); setTopic(""); }}>
          {papers.map(({ label }, i) => <option value={i} key={label}>{label}</option>)}
        </Choice>
        {paper.subject && <Choice label="Subject" value={paper.subject} onChange={() => {}}><option>{paper.subject}</option></Choice>}
        <Choice label={paper.subject ? "Topic" : "Subject"} value={category} onChange={(v) => { setCategory(v); setTopic(""); }}>
          <option value="" disabled>Select a practice area</option>
          {paper.pools.map(({ category: name }) => <option key={name}>{name}</option>)}
        </Choice>
        {pool?.topics && <Choice label={exam === "NDA" ? "Science discipline" : "Topic"} value={topic} onChange={setTopic}>
          {pool.mixed && <option value="">{pool.category} · mixed</option>}
          {pool.topics.map((name) => <option key={name}>{name}</option>)}
        </Choice>}
      </div>
      <div className="mt-6 border-t border-slate-200 pt-5">
        {sizes.length > 0 && <div className="grid gap-3 sm:grid-cols-2">
          {sizes.map(({ questions, coins }) => (
            <div key={questions} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-bold text-slate-900">{questions} questions</p>
              <p className="mt-0.5 text-sm text-slate-600">{coins} coins</p>
            </div>
          ))}
        </div>}
        <p className={`${sizes.length ? "mt-4" : ""} text-sm text-slate-600`} role="status">{status}</p>
      </div>
    </section>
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
