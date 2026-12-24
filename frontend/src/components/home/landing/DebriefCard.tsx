"use client";

import { ArrowRight } from "lucide-react";
import { sampleAttemptFor, formatDuration } from "./sampleAttempt";

const R = 52;
const C = 2 * Math.PI * R;

/** The hero's "live debrief": a coded replica of the real mock report's score panel. */
export default function DebriefCard({ exam }: { exam: string }) {
  const a = sampleAttemptFor(exam);
  const ranked = [...a.subjects].sort((x, y) => x.accuracy - y.accuracy);
  const bars = [ranked[ranked.length - 1], ...ranked.slice(0, 2)];

  return (
    <div role="img" aria-label="Example of a Defence Pathshala mock report" className="relative mx-auto w-full max-w-[31rem] lg:mr-0">
      {/* Keyed by exam, so the bars and ring draw again when the learner switches exam. */}
      <div key={exam} className="rounded-3xl bg-white p-5 text-ink shadow-[0_50px_100px_-30px_rgba(0,0,0,0.7)] sm:p-7">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-[15px] font-semibold tracking-tight sm:text-base">{a.title}</p>
          <p className="shrink-0 text-xs font-medium text-slate-500">Sample report</p>
        </div>

        <div className="mt-5 flex items-center gap-5 sm:gap-7">
          <div className="relative size-28 shrink-0 sm:size-36">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
              <circle cx="60" cy="60" r={R} fill="none" stroke="#e8ecf2" strokeWidth="8" />
              <circle className="dp-ring" cx="60" cy="60" r={R} fill="none" stroke="#2563eb" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} style={{ strokeDashoffset: C * (1 - a.score / a.maxMarks), ["--dp-ring" as string]: C }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[1.6rem] font-semibold leading-none tabular-nums tracking-[-0.04em] sm:text-[2rem]">{a.score.toFixed(2)}</span>
              <span className="mt-1 text-xs text-slate-500">of {a.maxMarks}</span>
            </div>
          </div>
          <dl className="min-w-0 flex-1 divide-y divide-slate-100 text-sm">
            {[
              { label: "Accuracy", value: `${a.accuracy.toFixed(1)}%` },
              { label: "Attempted", value: `${a.attempted}/${a.totalQuestions}` },
              { label: "Time used", value: formatDuration(a.timeUsedSeconds) },
              { label: "Lost to negatives", value: `−${a.negatives.toFixed(2)}`, bad: true },
            ].map(({ label, value, bad }) => (
              <div key={label} className="flex items-baseline justify-between gap-2 py-1.5 sm:py-2">
                <dt className="truncate text-[13px] text-slate-500 sm:text-sm">{label}</dt>
                <dd className={`font-semibold tabular-nums ${bad ? "text-rose-600" : ""}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-5 hidden space-y-3 sm:block">
          {bars.map((s, i) => (
            <div key={s.subject} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 text-[13px]">
              <span className="truncate font-medium text-slate-700">{s.subject}</span>
              <span className="h-1.5 overflow-hidden rounded-full bg-slate-100"><span className={`dp-grow block h-full rounded-full ${i === 0 ? "bg-emerald-500" : "bg-amber-400"}`} style={{ width: `${s.accuracy}%`, animationDelay: `${0.3 + i * 0.1}s` }} /></span>
              <span className="text-right font-semibold tabular-nums">{s.accuracy.toFixed(0)}%</span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-ink p-4 text-white">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brass-soft text-ink"><ArrowRight className="size-3.5" aria-hidden /></span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-brass-soft">Revise this next</p>
            <p className="mt-0.5 text-[15px] font-semibold leading-snug">{a.nextTopic}</p>
            <p className="mt-1 text-xs text-slate-400">{a.nextReason}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
