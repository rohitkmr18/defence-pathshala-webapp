import Link from "next/link";
import { ArrowRight, CircleCheck, Compass, Focus, NotebookPen } from "lucide-react";
import { authUrl } from "@/lib/auth-redirect";
import { Eyebrow } from "./motion";

const takeaways = [
  { title:"Know what to leave alone", detail:"Keep strong topics warm. Spend your next session where it can make a difference.", Icon:Compass },
  { title:"Turn a mistake into a revision task", detail:"Use the explanation, then practise the underlying idea in a fresh question.", Icon:Focus },
  { title:"Pick up where you left off", detail:"Sign in to keep your attempts and return to your progress.", Icon:NotebookPen },
];
export default function WhyDefencePathshalaSection() {
  return (
    <section aria-labelledby="why-dp-title" className="border-y border-slate-200 bg-white py-14 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-14">
        <div>
          <Eyebrow>Why Defence Pathshala?</Eyebrow>
          <h2 id="why-dp-title" className="mt-4 max-w-xl text-3xl font-black leading-tight tracking-tight text-ink sm:text-5xl">Stop practising what you already know.</h2>
          <p className="dp-description mt-4 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">You have limited study time. A score tells you how the last attempt went. Defence Pathshala helps you decide what to do in the next one.</p>
          <ul className="mt-6 space-y-4">
            {takeaways.map(({ title,detail,Icon })=><li key={title} className="flex items-start gap-3">
              <span className="shrink-0 rounded-xl bg-amber-100 p-2.5 text-amber-950"><Icon className="size-4.5" aria-hidden /></span>
              <div><h3 className="font-extrabold text-ink">{title}</h3><p className="dp-description mt-0.5 text-sm text-slate-600">{detail}</p></div>
            </li>)}
          </ul>
          <p className="dp-description mt-5 text-sm leading-relaxed text-slate-600">Full and sectional mocks help you practise at different scales. The analysis tells you what to work on before the next one.</p>
          <Link href={authUrl("/auth/login","/dashboard")} className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-extrabold text-white outline-offset-4 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-700 sm:w-auto">Sign in to save your progress <ArrowRight className="size-4 text-brass-soft" aria-hidden /></Link>
          <Link href="/mock-tests" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-extrabold text-ink underline decoration-brass underline-offset-4 hover:text-blue-700 sm:ml-4">See full and sectional mocks <ArrowRight aria-hidden className="size-4" /></Link>
        </div>
        <figure className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-xl sm:p-8">
          <div className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" aria-hidden />
          <figcaption className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-brass-soft">After a CDS GK attempt</span><span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-bold text-slate-300">Illustrative example</span></figcaption>
          <p className="mt-4 text-2xl font-black leading-snug tracking-tight">What should I revise tomorrow?</p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4"><p className="text-xs font-bold text-slate-300">What happened</p><p className="mt-2 text-sm font-extrabold">Polity: lost marks on eye-catching distractors.</p></div>
            <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4"><p className="text-xs font-bold text-slate-300">What can wait</p><p className="dp-description mt-2 text-sm font-extrabold">Geography: keep it in rotation, not today's priority.</p></div>
          </div>
          <div className="mt-3 flex items-start gap-3 rounded-2xl bg-brass-soft p-4 text-ink"><CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0" /><div><p className="font-mono text-[10px] font-bold uppercase tracking-wider">Next session</p><p className="dp-description mt-1 text-sm font-extrabold">Review the Polity explanations and try a fresh set.</p></div></div>
        </figure>
      </div>
    </section>
  );
}
