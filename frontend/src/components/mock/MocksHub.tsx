"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "@/components/common/AppLink";
import { useRouter } from "next/navigation";
import { ArrowRight, BarChart3, ChevronDown, Clock, Coins, History, RotateCcw, Target } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { authUrl } from "@/lib/auth-redirect";
import MockAnalysisDemo from "@/components/mock/MockAnalysisDemo";
import { fullExamLabel, fullMockOrder, type FullHubData } from "@/lib/mock/full-hub-model";
import { aboutRupees, rupeeLabel, type PackRate } from "@/lib/wallet/rupee-hint";

const action="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-extrabold focus-visible:outline-2 focus-visible:outline-blue-700";
const hours=(seconds:number)=>seconds%3600===0?`${seconds/3600} hour${seconds===3600?"":"s"}`:`${Math.round(seconds/60)} min`;
const fmt=(n:number)=>Number.isInteger(n)?String(n):n.toFixed(2);

function Selection({data}:{data:FullHubData}) {
  const router=useRouter();
  const [pending,startTransition]=useTransition();
  const [exam,setExam]=useState(data.exam);
  const [paper,setPaper]=useState(data.paper);
  const option=data.groups.find(g=>g.exam===exam);
  const move=(e:string,p:string)=>{
    const url=new URLSearchParams(); if(e)url.set("exam",e); if(p)url.set("paper",p);
    startTransition(()=>router.replace(`/mock-tests${url.size?"?"+url.toString():""}#available-mocks`,{scroll:false}));
  };
  return <div className="mt-4 grid gap-3 sm:grid-cols-2" aria-busy={pending}>
    <Selector label="Exam" value={exam} onChange={v=>{
      const x=data.groups.find(g=>g.exam===v); if(!x)return;
      const p=x.papers.length===1?x.papers[0].id:"";
      setExam(x.exam);setPaper(p);move(x.exam,p);
    }}>
      <option value="" disabled>Select an exam</option>
      {data.groups.map(g=><option key={g.exam} value={g.exam}>{fullExamLabel[g.exam]}</option>)}
    </Selector>
    {option && option.exam!=="AFCAT" && option.papers.length>1 && <Selector label="Paper" value={paper} onChange={v=>{
      const p=option.papers.find(x=>x.id===v);if(!p)return;setPaper(p.id);move(option.exam,p.id);
    }}>
      <option value="" disabled>Select a paper</option>
      {option.papers.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
    </Selector>}
    {pending && <p role="status" className="text-xs font-semibold text-slate-600">Finding your next mock…</p>}
  </div>;
}
function Selector({label,value,onChange,children}:{label:string;value:string;onChange:(value:string)=>void;children:React.ReactNode}){
  return <label className="grid min-w-0 gap-1.5"><span className="text-xs font-bold uppercase tracking-wide text-slate-600">{label}</span><span className="relative">
    <select aria-label={label} value={value} onChange={e=>onChange(e.target.value)} className="min-h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 pr-9 text-base font-bold text-ink focus-visible:outline-2 focus-visible:outline-blue-700">{children}</select>
    <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-600" />
  </span></label>;
}
type Props = {
  data: FullHubData;
  unavailable: boolean;
  guest: boolean;
  showDemo?: boolean;
  coinPrices?: number[];
  /** Enabled packs, cheapest first. Shown to guests too, so prices are clear before sign-in. */
  rechargePacks?: PackRate[];
  welcomeOffer?: ReactNode;
};

export default function MocksHub({ data, unavailable, guest, showDemo, coinPrices = [], rechargePacks = [], welcomeOffer }: Props) {
  const {next,pattern,library}=data;
  const rate=rechargePacks[0]??null;
  const withRupees=(coins:number)=>{const r=aboutRupees(coins,rate);return r?`${coins} coins (${r})`:`${coins} coins`;};
  const demoPaper=data.paper || "cds-gk";
  return <section aria-labelledby="full-selector-title" className="space-y-4">
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-brass-soft"><Target aria-hidden className="size-5"/></span>
        <div><p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Full mocks</p>
          <h2 id="full-selector-title" className="mt-0.5 text-xl font-black tracking-tight text-ink sm:text-2xl">Choose your exam</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">Get the next mock for your selection. Your unlocked mocks and past attempts stay yours.</p></div>
      </div>
      <Selection key={`${data.exam}:${data.paper}`} data={data}/>
    </div>
    {unavailable ? <p role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">Couldn’t check which mock comes next. Refresh to try again.</p> :
      next ? <><article aria-labelledby="next-full-mock" className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-md sm:p-7">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10"/>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-brass-soft">Your next full mock</p>
          {next.resume ? <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold"><Clock aria-hidden className="size-3.5"/> In progress</span> : next.coinPrice ? <span className="inline-flex items-center gap-1.5 rounded-full bg-brass-soft px-3 py-1 text-xs font-black text-ink"><Coins aria-hidden className="size-3.5"/>{withRupees(next.coinPrice)}</span>:null}
        </div>
        <h3 id="next-full-mock" className="mt-2 text-xl font-black tracking-tight sm:text-2xl">{next.resume?"Continue your mock":`Attempt your ${fullMockOrder(next.order)} mock`}</h3>
        {next.languageBadge && <span className="mt-2 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">{next.languageBadge}</span>}
        <p className="mt-1 text-sm text-slate-300">Sit it under exam conditions, then see where your marks went.</p>
        <Link href={guest ? authUrl("/auth/login", next.href) : next.href} prefetch={guest ? false : undefined} onClick={guest && data.exam === "AFCAT" ? () => trackLearningEvent("afcat_signin_click", { placement: "full_mocks" }) : undefined} className={action+" mt-4 bg-brass-soft text-ink hover:bg-brass"}>{guest?"Sign in to continue":next.resume?"Resume mock":next.coinPrice?"Unlock and start your mock":"Start your mock"}<ArrowRight aria-hidden className="size-4"/></Link>
      </article>
      </> : data.paper ? <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">No new mock available for this selection right now.</p> : null}
      {!unavailable && pattern && <>
      <section aria-label="Paper pattern" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-slate-600">Selected paper</p>
        <h3 className="mt-1 text-base font-black text-ink">{data.groups.find(g=>g.exam===data.exam)?.papers.find(p=>p.id===data.paper)?.label} · Pattern</h3>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[["Questions",pattern.questions],["Time",hours(pattern.durationSeconds)],["Marks",pattern.maxMarks]].map(([label,value])=><div key={label} className="rounded-xl bg-slate-50 p-2.5"><dt className="text-xs font-semibold text-slate-600">{label}</dt><dd className="mt-0.5 font-black tabular-nums text-ink">{value}</dd></div>)}
        </dl>
        {pattern.examOnly && <a className="mt-3 inline-block text-xs font-semibold text-blue-700 underline" href="https://upsc.gov.in/uploads/2026/06/Notif-NDA-II-2026-Engl-200526.pdf#page=19">Official UPSC exam pattern</a>}
      </section>
      </>}
    {coinPrices.length > 0 && <section aria-labelledby="full-coins-title" className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h3 id="full-coins-title" className="flex items-center gap-2 font-black text-ink"><Coins aria-hidden className="size-4" /> Coins &amp; top-up</h3>
      <p className="text-sm font-semibold text-ink">
        {next?.coinPrice != null ? `Your next full mock: ${withRupees(next.coinPrice)}.`
          : next ? "No new coins needed for the mock shown above."
          : coinPrices.length === 1 ? `${withRupees(coinPrices[0])} to unlock a paid full mock.`
          : "Choose a paper to see the coin cost of its next paid mock."}
      </p>
      <p className="text-sm text-slate-600">Coins unlock mocks. Rupees buy a wallet top-up, not an individual mock.</p>
      {rechargePacks.length > 0 && <div>
        <p className="text-xs font-bold uppercase tracking-wide text-slate-600">Coin packs</p>
        <ul aria-label="Coin packs" className="mt-1.5 flex flex-wrap gap-2">
          {rechargePacks.map(p=><li key={p.amountPaise} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700"><strong className="text-ink">{rupeeLabel(p.amountPaise)}</strong> for {p.coins} coins</li>)}
        </ul>
        {rate && <p className="mt-1.5 text-xs text-slate-600">Rupee figures above use the {rupeeLabel(rate.amountPaise)} pack. Pay by UPI, card or net banking.</p>}
      </div>}
      {welcomeOffer}
    </section>}
    {showDemo && <MockAnalysisDemo paper={demoPaper} />}
    {library.length>0&&<section aria-labelledby="full-library" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h3 id="full-library" className="flex items-center gap-2 font-black text-ink"><History aria-hidden className="size-4"/> Previous attempts</h3>
      <p className="mt-1 text-xs text-slate-600">Your unlocked mocks and earlier attempts across exams. Most recent purchases first.</p>
      <ul className="mt-2 divide-y divide-slate-100">{library.map(m=><li key={m.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-3">
        <div className="min-w-0"><p className="break-words text-sm font-extrabold text-ink">{m.title}</p><p className="mt-0.5 text-xs text-slate-500">{m.exam} · {m.paper}{m.purchased?" · Unlocked":""}</p>
          {m.score!==null&&m.max!==null&&<p className="mt-0.5 text-xs text-slate-600">Last score {fmt(m.score)} / {fmt(m.max)}</p>}</div>
        <div className="flex flex-wrap gap-2">
          {m.review&&<Link href={m.review} className={action+" bg-ink text-white"}><BarChart3 aria-hidden className="size-4"/> See analysis</Link>}
          <Link href={m.start} className={action+" border border-slate-200 text-ink"}><RotateCcw aria-hidden className="size-4"/>{m.resume?"Resume mock":m.review?"Retake":"Start mock"}</Link>
        </div></li>)}</ul>
    </section>}
  </section>;
}
