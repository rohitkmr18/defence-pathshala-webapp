import Link from "@/components/common/AppLink";
import { ArrowRight, Check, X } from "lucide-react";
import type { HeatmapData } from "@/lib/home-insights";
import { ScoreRing } from "./Floats";
import { sampleAttemptFor } from "./sampleAttempt";
import { Accent, Eyebrow, Heading, MONO, RING, WRAP } from "./ui";
import css from "./home.module.css";

/** The whole product as one round trip. Step names are the names the app itself uses. */
export default function LoopSection({ data }: { data: HeatmapData }) {
  const a = sampleAttemptFor("cds");
  const top = data.topTopics.slice(0, 3), most = Math.max(...top.map((t) => t.count));
  const steps = [
    { name: "Decode", say: "See what the paper repeats.", href: "/dashboard/question-bank", drop: "lg:mt-24", view: (
      <ul className="grid w-full gap-2.5">{top.map((t, i) => <li key={t.topic}><span className="flex justify-between gap-2 text-xs font-bold"><span className="truncate">{t.topic}</span><span className="tabular-nums text-brass-soft">{t.count}</span></span><span className="mt-1 block h-1.5 rounded-full bg-white/10"><span className={`block h-full rounded-full ${i ? "bg-blue-400" : "bg-brass-soft"}`} style={{ width: `${(t.count / most) * 100}%` }} /></span></li>)}</ul>
    ) },
    { name: "Drill", say: "Practise those topics, free.", href: "/dashboard/practice", drop: "lg:mt-10", view: (
      <div className="w-full"><p className="mb-2 text-[13px] font-bold leading-snug">Gandhi’s first satyagraha in India?</p><ul className="grid gap-1.5 text-xs font-semibold">
        {[["A", "Champaran", true], ["B", "Kheda", false], ["C", "Bardoli", null]].map(([k, t, r]) => <li key={k as string} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 ${r ? "bg-brass-soft text-ink" : r === false ? "bg-rose-500/20 text-rose-100" : "bg-white/6 text-slate-300"}`}><span className="font-mono">{k}</span><span className="flex-1">{t}</span>{r ? <Check aria-hidden className="size-3.5" /> : r === false ? <X aria-hidden className="size-3.5" /> : null}</li>)}
      </ul></div>
    ) },
    { name: "Mock", say: "Sit the real clock and marking.", href: "/mock-tests", drop: "lg:mt-14", view: (
      <div className="flex w-full items-center gap-4"><ScoreRing id="loopRing" score={a.score} max={a.maxMarks} className="size-[5.6rem]" /><p className="text-xs font-semibold leading-relaxed text-slate-300"><span className="block text-2xl font-black tabular-nums text-white">2:00:00</span>120 questions</p></div>
    ) },
    { name: "Mistakes Vault", say: "Redo each miss until it is fixed.", href: "/dashboard/mistakes", drop: "lg:mt-0", view: (
      <ul className="grid w-full gap-1.5 text-xs font-semibold">{[["Monsoon", "Fixed"], ["Vitamins", "Fixed"], ["Parliament", "Try again"]].map(([t, s]) => <li key={t} className="flex items-center justify-between rounded-lg bg-white/6 px-2.5 py-2"><span>{t}</span><span className={s === "Fixed" ? "text-emerald-300" : "text-brass-soft"}>{s}</span></li>)}</ul>
    ) },
  ];
  return (
    <section id="loop" aria-labelledby="loop-title" className="relative isolate overflow-hidden bg-ink py-10 text-white sm:py-16 lg:py-20">
      <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
      <div aria-hidden className="absolute bottom-0 left-1/2 -z-10 h-72 w-[60rem] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[120px]" />
      <div className={`${WRAP} relative`}>
        <div className="max-w-2xl">
          <Eyebrow dark>How marks go up</Eyebrow>
          <Heading id="loop-title">Four steps. <Accent dark>Repeat till exam day.</Accent></Heading>
        </div>
        {/* The climb: one brass line that draws itself as the row scrolls in. */}
        <svg aria-hidden className="pointer-events-none absolute inset-x-0 bottom-16 -z-10 hidden h-[24rem] w-full lg:block" viewBox="0 0 1150 380" preserveAspectRatio="none" fill="none">
          <path pathLength={1} className={css.path} d="M-60 372 C 180 350, 260 250, 430 262 S 700 250, 830 170 S 1040 40, 1230 -30" stroke="var(--color-brass-soft)" strokeWidth="2.5" />
        </svg>
        <ol className="mt-8 flex gap-3 max-lg:-mx-4 max-lg:snap-x max-lg:overflow-x-auto max-lg:px-4 max-lg:pb-3 max-lg:[scrollbar-width:none] sm:gap-5 lg:mt-2 lg:grid lg:grid-cols-4 lg:items-start">
          {steps.map((s, i) => (
            <li key={s.name} className={`w-[16.2rem] shrink-0 snap-center lg:w-auto ${s.drop} ${css.lift}`} style={{ animationRange: `entry ${5 + i * 6}% cover ${26 + i * 5}%` }}>
              <div className={css.drift} style={{ animationDelay: `${-i * 1.7}s` }}>
                <Link href={s.href} className={`${css.float} ${css.glass} group flex min-h-[17.5rem] flex-col rounded-3xl p-5 transition-colors hover:border-brass-soft/60 ${RING}`}>
                  <span className="flex items-center justify-between"><span className={`${MONO} text-xs tracking-[0.18em] text-brass-soft`}>0{i + 1}</span><ArrowRight aria-hidden className="size-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-brass-soft" /></span>
                  <span className="flex flex-1 items-center py-4">{s.view}</span>
                  <span className="text-xl font-black tracking-tight">{s.name}</span>
                  <span className="mt-1 text-sm leading-snug text-slate-300">{s.say}</span>
                </Link>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-xs font-semibold text-slate-400">Topic counts are real. The answers, score and mistakes shown are examples.</p>
      </div>
    </section>
  );
}
