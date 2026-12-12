import Link from "next/link";
import { ArrowUpRight, Layers3, Lock, ScanLine, Timer } from "lucide-react";

const examples=[
  {title:"Full mocks",text:"Rehearse a full paper under exam conditions.",Icon:Timer},
  {title:"Sectional tests",text:"Focus on one area with 25 or 50 questions, when both sizes are available.",Icon:Layers3},
  {title:"After-attempt analysis",text:"See which topics and decisions cost you marks, then review the explanations.",Icon:ScanLine},
];

export default function PremiumMocksTeaser(){
  return <section aria-labelledby="home-premium-mocks" className="bg-field px-4 py-8 sm:px-6 sm:py-10">
    <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl border border-brass/25 bg-ink p-5 text-white shadow-xl sm:p-8">
      <div className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" aria-hidden />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-brass/35 bg-brass/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-brass-soft"><Lock aria-hidden className="size-3.5" />Premium mocks · Coin unlock</p>
          <h2 id="home-premium-mocks" className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">Practise the paper. Plan the comeback.</h2>
        </div>
        <Link href="/mock-tests" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brass-soft px-4 text-sm font-extrabold text-ink outline-offset-4 hover:bg-white focus-visible:outline-2 focus-visible:outline-brass-soft">Explore mock tests<ArrowUpRight aria-hidden className="size-4" /></Link>
      </div>
      <ul className="mt-5 grid min-w-0 gap-2 sm:grid-cols-3">
        {examples.map(({title,text,Icon})=><li key={title} className="min-w-0 rounded-xl border border-white/10 bg-white/[0.05] p-3.5">
          <div className="flex items-center gap-2"><Icon aria-hidden className="size-4 shrink-0 text-brass-soft" /><h3 className="text-sm font-extrabold">{title}</h3></div>
          <p className="dp-description mt-1.5 text-xs leading-relaxed text-slate-300">{text}</p>
        </li>)}
      </ul>
    </div>
  </section>;
}
