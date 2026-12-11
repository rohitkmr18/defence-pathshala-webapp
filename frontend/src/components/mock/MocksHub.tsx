"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, CheckCircle2, ChevronDown, Clock, Coins, History, PlayCircle, RotateCcw, Target } from "lucide-react";
import { useMockAttempts, type MockAttempt } from "@/lib/mock/attempts";
import { mockCatalogueHref, mockSessionHref, type MockPaperId } from "@/lib/mock/papers";
import { nextMockForPaper } from "@/lib/mock/queue";
import { hasMockAccess, useWalletSnapshot } from "@/lib/wallet/client";

export type HubMock = {
  id: string;
  title: string;
  code?: string;
  questions: number;
  durationSeconds: number;
  maxMarks: number;
  coinPrice?: number;
  exam: "CDS" | "CAPF" | "AFCAT" | "NDA";
  draftHref?: string;
  /** DP engine paper, absent for AFCAT. */
  paper?: MockPaperId;
};

type AfcatAttempt = { sessionId: string; testId?: string; score: number | null; maxMarks: number; completedAt: string | null };
type AfcatData = { attempts: AfcatAttempt[]; inProgress: { sessionId: string; testId?: string } | null };

type TileStatus = {
  inProgressHref: string | null;
  completed: number;
  last: { score: number; max: number; href: string } | null;
  best: number | null;
  lastAt: string | null;
};

const EXAMS = ["CDS", "CAPF", "AFCAT", "NDA"] as const;
type Exam = (typeof EXAMS)[number];
const labels:Record<Exam,string> = {CDS:"CDS",CAPF:"CAPF (AC)",AFCAT:"AFCAT",NDA:"NDA"};
const papersByExam:Record<Exam,readonly {id:string;label:string}[]> = {
  CDS:[{id:"cds-gk",label:"General Knowledge"},{id:"cds-english",label:"English"}],
  CAPF:[{id:"capf-p1",label:"Paper I"}],
  AFCAT:[{id:"afcat-full",label:"AFCAT full paper"}],
  NDA:[{id:"nda-maths",label:"Mathematics"},{id:"nda-gat",label:"General Ability Test (GAT)"}],
};
const paperOf=(mock:HubMock):string => mock.paper ?? (mock.exam==="AFCAT" ? "afcat-full" : "nda-maths");
const hours = (s: number) => (s % 3600 === 0 ? `${s / 3600} hour${s === 3600 ? "" : "s"}` : `${Math.round(s / 60)} min`);
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
const dateValue=(s?:string|null)=>s&&Number.isFinite(Date.parse(s)) ? Date.parse(s) : 0;

export default function MocksHub({ mocks }: { mocks: HubMock[] }) {
  const [exam,setExam]=useState<Exam|"">("");
  const [paper,setPaper]=useState("");
  const wallet = useWalletSnapshot(mocks.some((mock) => Boolean(mock.coinPrice)));
  const { attempts,error:dpError } = useMockAttempts(true);
  const [afcat, setAfcat] = useState<{ data:AfcatData|null; error:boolean } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/afcat/dashboard", { cache:"no-store",signal:controller.signal })
      .then(async response => {
        const result:AfcatData|null = response.ok ? (await response.json()) as AfcatData : null;
        if(!controller.signal.aborted) setAfcat({data:result,error:!response.ok&&response.status!==401});
      })
      .catch(()=>{if(!controller.signal.aborted)setAfcat({data:null,error:true});});
    return ()=>controller.abort();
  }, []);

  const statusById = useMemo(() => buildStatus(mocks, attempts ?? [], afcat?.data ?? null), [mocks, attempts, afcat]);
  const shortlist=mockPapers(exam,paper,mocks);
  const {next,previous}=nextMockForPaper(shortlist,statusById);
  const review=[...previous].sort((a,b)=>dateValue(statusById.get(b.id)?.lastAt)-dateValue(statusById.get(a.id)?.lastAt));
  const loading=exam==="AFCAT"?afcat===null:attempts===null;
  const failed=exam==="AFCAT"?afcat?.error===true:dpError;
  const paperText=exam ? papersByExam[exam].find(x=>x.id===paper)?.label : null;
  const draftReview=shortlist.filter(m=>m.draftHref);

  return (
    <section aria-labelledby="full-selector-title" className="space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-brass-soft"><Target aria-hidden className="size-5" /></span>
          <div><p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Full mocks</p>
            <h2 id="full-selector-title" className="mt-0.5 text-xl font-black tracking-tight text-ink sm:text-2xl">Choose your exam and paper</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">See your next full mock and review any previous attempts below it.</p></div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Selector label="Exam" value={exam} onChange={v=>{
            const e=v as Exam;setExam(e);setPaper(papersByExam[e].length===1?papersByExam[e][0].id:"");
          }}>
            <option value="" disabled>Select an exam</option>
            {EXAMS.map(e=><option key={e} value={e}>{labels[e]}</option>)}
          </Selector>
          <Selector label="Paper" value={paper} disabled={!exam} onChange={setPaper}>
            <option value="" disabled>{exam?"Select a paper":"Choose your exam first"}</option>
            {exam && papersByExam[exam].map(x=><option key={x.id} value={x.id}>{x.label}</option>)}
          </Selector>
        </div>
      </div>

      {exam && paper && (
        <div className="space-y-3" aria-label={`${labels[exam]} · ${paperText}`}>
          {loading && shortlist.some(m=>!m.draftHref) ? <p role="status" className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">Checking which mock comes next…</p> :
          failed && shortlist.some(m=>!m.draftHref) ? <p role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">Couldn’t check your previous attempts. Refresh to see your next mock.</p> :
          next ? <NextCard mock={next} status={statusById.get(next.id)} access={wallet?.products.find(p=>p.engine===(next.paper?"mock":"afcat")&&p.test_id===next.id)?.access} /> :
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="font-bold text-ink">{review.length ? "You’re up to date on this paper" : "No published full mock for this paper yet"}</p>
            <p className="mt-1 text-sm text-slate-600">{review.length ? "Review a previous attempt or retake it below." : "Try another paper or practise a previous-year paper."}</p>
          </div>}
          {!loading && !failed && review.length>0 && (
            <section aria-labelledby="full-history" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <h3 id="full-history" className="flex items-center gap-2 font-black text-ink"><History aria-hidden className="size-4" /> Previous mocks</h3>
              <ul className="mt-2 divide-y divide-slate-100">{review.map(m=>{
                const last=statusById.get(m.id)?.last;
                if(!last) return null;
                return <li key={m.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0"><p className="break-words text-sm font-extrabold text-ink">{m.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">Last score {fmt(last.score)} / {fmt(last.max)}</p></div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={last.href} className={action+" bg-ink text-white hover:bg-slate-800"}><BarChart3 aria-hidden className="size-4" /> See analysis</Link>
                    <Link href={startHref(m)} className={action+" border border-slate-200 text-ink hover:bg-slate-50"}><RotateCcw aria-hidden className="size-4" /> Retake</Link>
                  </div>
                </li>;
              })}</ul>
            </section>
          )}
          {draftReview.length>0 && <details className="rounded-2xl border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer text-sm font-bold text-ink">Staff review · unpublished drafts</summary>
            <ul className="mt-3 space-y-2">{draftReview.map(m=><li key={m.id}><Link className="text-sm font-bold text-blue-800 underline" href={m.draftHref!}>{m.title} · Review draft</Link></li>)}</ul>
          </details>}
        </div>
      )}
    </section>
  );
}

function mockPapers(exam:Exam|"",paper:string,mocks:HubMock[]){
  return mocks.filter(m=>m.exam===exam&&paperOf(m)===paper)
    .sort((a,b)=>(a.code??a.title).localeCompare(b.code??b.title,"en",{numeric:true}));
}

const action="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-extrabold focus-visible:outline-2 focus-visible:outline-blue-700 sm:text-sm";

function Selector({label,value,disabled,onChange,children}:{label:string;value:string;disabled?:boolean;onChange:(s:string)=>void;children:React.ReactNode}){
  return <label className="flex min-w-0 flex-col gap-1.5">
    <span className="text-xs font-bold uppercase tracking-wide text-slate-600">{label}</span>
    <span className="relative">
      <select aria-label={label} disabled={disabled} value={value} onChange={e=>onChange(e.target.value)}
        className="min-h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 pr-9 text-base font-bold text-ink focus-visible:outline-2 focus-visible:outline-blue-700 disabled:opacity-55">{children}</select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-600" />
    </span>
  </label>;
}

function NextCard({mock,status,access}:{mock:HubMock;status?:TileStatus;access?:string}) {
  const resume=status?.inProgressHref;
  const paid=mock.coinPrice && !hasMockAccess(access);
  return <article aria-labelledby="next-full-mock" className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-md sm:p-7">
    <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-brass-soft">{resume ? "Continue your mock" : "Your next full mock"}</p>
      {resume ? <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold"><Clock aria-hidden className="size-3.5" /> In progress</span> :
        paid ? <span className="inline-flex items-center gap-1.5 rounded-full bg-brass-soft px-3 py-1 text-xs font-black text-ink"><Coins aria-hidden className="size-3.5" />{mock.coinPrice} coins</span> :
        mock.coinPrice ? <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-bold"><CheckCircle2 aria-hidden className="size-3.5" /> Access included</span> : null}
    </div>
    <h3 id="next-full-mock" className="mt-2 break-words text-xl font-black tracking-tight sm:text-2xl">{mock.title}</h3>
    <p className="mt-1 text-sm text-slate-300">{mock.questions} questions · {hours(mock.durationSeconds)} · {mock.maxMarks} marks</p>
    <Link href={resume || startHref(mock)} className={action+" mt-4 bg-brass-soft text-ink hover:bg-brass"}>
      {resume ? <><PlayCircle aria-hidden className="size-4" /> Resume mock</> : <>{mock.coinPrice && access !== undefined && !hasMockAccess(access) ? "Unlock and start" : "Start mock"} <ArrowRight aria-hidden className="size-4" /></>}
    </Link>
  </article>;
}

function startHref(m: HubMock) {
  return m.paper ? mockCatalogueHref(m.paper, m.id) : `/afcat/lab?testId=${encodeURIComponent(m.id)}`;
}

function buildStatus(mocks: HubMock[], dp: MockAttempt[], afcat: AfcatData | null) {
  const map = new Map<string, TileStatus>();
  const entry = (id: string) => {
    if (!map.has(id)) map.set(id, { inProgressHref: null, completed: 0, last: null, best: null, lastAt: null });
    return map.get(id)!;
  };
  const byDate = (a: string | null | undefined, b: string | null | undefined) => dateValue(a)-dateValue(b);
  for (const a of [...dp].sort((x, y) => byDate(x.result?.completedAt ?? x.startedAt, y.result?.completedAt ?? y.startedAt))) {
    const e = entry(a.testId);
    const href = mockSessionHref(a.paperId, a.sessionId);
    if (a.result) {
      e.completed += 1;
      e.last = { score: a.result.score, max: a.result.maxMarks, href };
      e.lastAt = a.result.completedAt;
      e.best = e.best === null ? a.result.score : Math.max(e.best, a.result.score);
    } else if (a.status === "IN_PROGRESS" && !a.expired) {
      e.inProgressHref = href;
    }
  }
  if (afcat) {
    for (const a of [...afcat.attempts].sort((x, y) => byDate(x.completedAt, y.completedAt))) {
      if (!a.testId || a.score === null) continue;
      const e = entry(a.testId);
      e.completed += 1;
      e.last = { score: a.score, max: a.maxMarks, href: `/afcat/lab?session=${encodeURIComponent(a.sessionId)}` };
      e.lastAt = a.completedAt;
      e.best = e.best === null ? a.score : Math.max(e.best, a.score);
    }
    if (afcat.inProgress?.testId) entry(afcat.inProgress.testId).inProgressHref = `/afcat/lab?session=${encodeURIComponent(afcat.inProgress.sessionId)}`;
  }
  // Keep only ids that are on the hub.
  const ids = new Set(mocks.map((m) => m.id));
  for (const id of [...map.keys()]) if (!ids.has(id)) map.delete(id);
  return map;
}

