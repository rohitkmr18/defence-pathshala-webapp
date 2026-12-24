"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { LANDING_EXAMS } from "./landingExam";
import { formatDuration, sampleAttemptFor } from "./sampleAttempt";

const R = 52, C = 2 * Math.PI * R;

/**
 * The hero's mock report. Until an exam is picked it shows one report per exam, once round, then
 * rests. Picking an exam holds that exam's report. Reduced motion keeps it still.
 */
export default function ReportCard({ exam }: { exam: string }) {
  const [step, setStep] = useState(0);
  const slugs = LANDING_EXAMS.map((e) => e.slug);
  useEffect(() => {
    if (exam || step >= slugs.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setStep(step + 1), 3600);
    return () => clearTimeout(t);
  }, [exam, step, slugs.length]);
  const a = sampleAttemptFor(exam || slugs[step % slugs.length]);
  const bars = [...a.subjects].sort((x, y) => y.accuracy - x.accuracy);
  const shown = [bars[0], ...bars.slice(-2)];
  return (
    <div role="img" aria-label="Example of a Defence Pathshala mock report" className="relative">
      <span aria-hidden className="absolute -left-2.5 -top-2.5 size-7 border-l-2 border-t-2 border-brass-soft" />
      <span aria-hidden className="absolute -bottom-2.5 -right-2.5 size-7 border-b-2 border-r-2 border-brass-soft" />
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#0d2140] via-[#0b1d38] to-[#123a6b] shadow-[0_30px_80px_-20px_rgba(3,10,25,0.8)] ring-1 ring-white/12">
        <div key={a.exam} className="dp-rise p-5 sm:p-8">
          <p className="text-sm font-semibold text-brass-soft">Your report, the moment you submit</p>
          <p className="mt-1 text-lg font-bold text-white sm:text-xl">{a.title}</p>
          <div className="mt-5 grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-4 min-[375px]:grid-cols-[7.5rem_minmax(0,1fr)] min-[375px]:gap-5 sm:grid-cols-[9.5rem_1fr] sm:gap-8">
            <div className="relative">
              <svg viewBox="0 0 120 120" className="w-full -rotate-90">
                <defs><linearGradient id="dp-ring-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#60a5fa" /><stop offset="1" stopColor="#e3c766" /></linearGradient></defs>
                <circle cx="60" cy="60" r={R} fill="none" stroke="#fff" strokeOpacity=".09" strokeWidth="9" />
                <circle cx="60" cy="60" r={R} fill="none" stroke="url(#dp-ring-fill)" strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - a.score / a.maxMarks)} className="dp-ring" style={{ "--dp-ring": C } as React.CSSProperties} />
              </svg>
              <p className="absolute inset-0 grid place-content-center text-center text-[1.25rem] font-black leading-none tracking-tight min-[375px]:text-[1.6rem] tabular-nums text-white sm:text-[2rem]">{a.score.toFixed(2)}<span className="mt-1.5 text-xs font-semibold tracking-normal text-slate-300">of {a.maxMarks}</span></p>
            </div>
            <dl className="divide-y divide-white/12 text-sm sm:text-base">
              {[["Accuracy", `${a.accuracy.toFixed(1)}%`], ["Attempted", `${a.attempted}/${a.totalQuestions}`], ["Time used", formatDuration(a.timeUsedSeconds)], ["Negatives", `−${a.negatives.toFixed(2)}`]].map(([k, v], i) => (
                <div key={k} className="flex items-baseline justify-between gap-2 py-2"><dt className="text-slate-300">{k}</dt><dd className={`whitespace-nowrap font-bold tabular-nums ${i === 3 ? "text-rose-300" : "text-white"}`}>{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="mt-6 space-y-3.5">
            {shown.map((s, i) => (
              <div key={s.subject}>
                <div className="flex justify-between text-sm font-semibold"><span className="text-white">{s.subject}</span><span className={`tabular-nums ${i ? "text-amber-300" : "text-emerald-300"}`}>{s.accuracy.toFixed(0)}%</span></div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10"><div className={`dp-grow h-full rounded-full ${i ? "bg-amber-400" : "bg-emerald-400"}`} style={{ width: `${s.accuracy}%`, animationDelay: `${0.2 + i * 0.1}s` }} /></div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex min-h-20 items-center gap-3.5 rounded-xl bg-brass-soft p-4 text-ink">
            <ArrowRight aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
            <p className="leading-snug"><span className="block text-sm font-semibold">Revise this next</span><span className="font-bold">{a.nextTopic}</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
