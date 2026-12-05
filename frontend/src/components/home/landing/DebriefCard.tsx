"use client";

import { AnimatePresence } from "framer-motion";
import { ArrowRight, Clock, ListChecks, Target, TrendingDown } from "lucide-react";
import { m, useReducedMotion, CountUp, EASE_OUT } from "./motion";
import { sampleAttemptFor, formatDuration } from "./sampleAttempt";

/** The hero's "live debrief": a coded replica of the real mock report's score panel. */
export default function DebriefCard({ exam }: { exam: string }) {
  const a = sampleAttemptFor(exam);
  const reduce = useReducedMotion();
  const pct = a.score / a.maxMarks;
  const R = 52;
  const C = 2 * Math.PI * R;
  const weakest = [...a.subjects].sort((x, y) => x.accuracy - y.accuracy).slice(0, 3);
  const strongest = [...a.subjects].sort((x, y) => y.accuracy - x.accuracy)[0];
  const bars = [strongest, ...weakest.slice(0, 2)];

  return (
    <div className="relative mx-auto w-full max-w-[30rem]" aria-label="Example of a Defence Pathshala mock report" role="img">
      {/* Brass corner ticks: drawing-sheet frame */}
      <span aria-hidden className="pointer-events-none absolute -left-2 -top-2 h-5 w-5 border-l-2 border-t-2 border-brass/70" />
      <span aria-hidden className="pointer-events-none absolute -bottom-2 -right-2 h-5 w-5 border-b-2 border-r-2 border-brass/70" />

      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={exam}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0d2140] via-[#0b1d38] to-[#123a6b] shadow-[0_30px_80px_-20px_rgba(3,10,25,0.8)] ring-1 ring-white/5"
        >
          {/* Window chrome */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <div className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" /><span className="h-2.5 w-2.5 rounded-full bg-white/15" /><span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">Mock report · Submitted</p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass-soft">Debrief</p>
            <p className="mt-1 truncate text-base font-bold text-white sm:text-lg">{a.title}</p>

            <div className="mt-4 flex items-center gap-5">
              <div className="relative h-32 w-32 shrink-0">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
                  <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="9" />
                  <m.circle
                    cx="60" cy="60" r={R} fill="none" stroke="url(#dpRing)" strokeWidth="9" strokeLinecap="round"
                    strokeDasharray={C}
                    initial={reduce ? false : { strokeDashoffset: C }}
                    animate={{ strokeDashoffset: C * (1 - pct) }}
                    transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.25 }}
                  />
                  <defs>
                    <linearGradient id="dpRing" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#60a5fa" /><stop offset="100%" stopColor="#e3c766" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <CountUp value={a.score} decimals={2} className="text-2xl font-black tabular-nums text-white" />
                  <span className="text-[11px] font-semibold text-slate-400">of {a.maxMarks}</span>
                </div>
              </div>

              <dl className="grid flex-1 grid-cols-2 gap-2">
                {[
                  { label: "Accuracy", value: `${a.accuracy.toFixed(1)}%`, icon: Target },
                  { label: "Attempted", value: `${a.attempted}/${a.totalQuestions}`, icon: ListChecks },
                  { label: "Time used", value: formatDuration(a.timeUsedSeconds), icon: Clock },
                  { label: "Negatives", value: `−${a.negatives.toFixed(2)}`, icon: TrendingDown, alert: true },
                ].map(({ label, value, icon: Icon, alert }) => (
                  <div key={label} className={`rounded-xl px-2.5 py-2 ring-1 ${alert ? "bg-rose-500/10 ring-rose-400/30" : "bg-white/5 ring-white/10"}`}>
                    <dt className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider ${alert ? "text-rose-200" : "text-blue-200"}`}><Icon className="h-3 w-3" aria-hidden />{label}</dt>
                    <dd className={`mt-0.5 text-sm font-black tabular-nums ${alert ? "text-rose-100" : "text-white"}`}>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5 space-y-2.5">
              {bars.map((s, i) => {
                const good = s.accuracy >= 75;
                return (
                  <div key={s.subject}>
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="text-slate-300">{s.subject}</span>
                      <span className={good ? "text-emerald-300" : "text-amber-300"}>{s.accuracy.toFixed(0)}% · {s.net >= 0 ? "+" : ""}{s.net.toFixed(2)}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <m.div
                        className={`h-full rounded-full ${good ? "bg-emerald-400" : "bg-amber-400"}`}
                        initial={reduce ? false : { width: 0 }}
                        animate={{ width: `${s.accuracy}%` }}
                        transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.5 + i * 0.12 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <m.div
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT, delay: 1.1 }}
              className="mt-5 flex items-start gap-3 rounded-xl border border-brass/40 bg-brass/10 p-3"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass text-ink"><ArrowRight className="h-3.5 w-3.5" aria-hidden /></span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brass-soft">Next action</p>
                <p className="text-sm font-bold leading-snug text-white">{a.nextTopic}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{a.nextReason}</p>
              </div>
            </m.div>
          </div>
        </m.div>
      </AnimatePresence>
    </div>
  );
}
