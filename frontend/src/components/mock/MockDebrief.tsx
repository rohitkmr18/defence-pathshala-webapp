"use client";

import type { ComponentType, ReactNode } from "react";
import { Activity, AlertTriangle, ArrowRight, BatteryLow, Gauge, Scale, ShieldCheck, Sparkles, TrendingUp, Zap } from "lucide-react";
import type { LedgerRow, PaceRead, ScoreStory, Verdict } from "@/lib/mock/debrief";
import { formatMockSeconds } from "@/lib/mock/analysis";

type Outcome = "CORRECT" | "INCORRECT" | "UNANSWERED";
const BAR: Record<Outcome, string> = { CORRECT: "bg-emerald-500", INCORRECT: "bg-rose-500", UNANSWERED: "bg-slate-300" };
export const debriefCard = "scroll-mt-32 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7";
const f2 = (n: number) => n.toFixed(2);
const whole = (n: number) => (Number.isInteger(Math.round(n * 100) / 100) ? String(Math.round(n)) : n.toFixed(2));

export function DebriefHeading({ eyebrow, title, sub, icon: Icon, right }: { eyebrow: string; title: string; sub?: ReactNode; icon: ComponentType<{ className?: string }>; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ink text-brass-soft"><Icon className="h-4.5 w-4.5" /></span>
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{`// ${eyebrow}`}</p>
          <h3 className="text-lg font-black tracking-tight text-slate-900 sm:text-xl">{title}</h3>
          {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

/** Chip row that jumps between debrief sections (the player header above it is already sticky). */
export function DebriefNav({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="Debrief sections" className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs [scrollbar-width:none]">
      <ul className="flex min-w-max gap-1">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className="inline-flex min-h-9 items-center rounded-xl px-3.5 text-xs font-bold text-slate-600 transition hover:bg-slate-900 hover:text-white">{i.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const VERDICT: Record<Verdict["tone"], { icon: ComponentType<{ className?: string }>; cls: string }> = {
  "attempt-more": { icon: TrendingUp, cls: "border-emerald-200 bg-emerald-50 text-emerald-950" },
  "guessing-hurts": { icon: AlertTriangle, cls: "border-rose-200 bg-rose-50 text-rose-950" },
  accuracy: { icon: Scale, cls: "border-amber-200 bg-amber-50 text-amber-950" },
  balanced: { icon: ShieldCheck, cls: "border-blue-200 bg-blue-50 text-blue-950" },
  "too-few": { icon: Activity, cls: "border-slate-200 bg-slate-50 text-slate-800" },
};

/** Earned → negatives → net as a waterfall against the paper's maximum, the strategy verdict and three what-ifs. */
export function ScoreStoryCard({ id, story, verdict, recoverable, recoverableLabel = "Easy & Moderate fixed", recoverableHint = "Wrong or skipped questions you should own" }: {
  id: string; story: ScoreStory; verdict: Verdict; recoverable?: number; recoverableLabel?: string; recoverableHint?: string;
}) {
  const fx = Number.isInteger(story.perCorrect) && Number.isInteger(story.perWrong) ? whole : f2;
  const w = (n: number) => `${Math.max(0, Math.min(100, (n / Math.max(story.max, 0.01)) * 100))}%`;
  const v = VERDICT[verdict.tone];
  const VIcon = v.icon;
  const rows = [
    { label: "Earned", detail: `${story.correct} correct × ${fx(story.perCorrect)}`, value: `+${fx(story.earned)}`, start: 0, width: story.earned, bar: "bg-emerald-500", text: "text-emerald-700" },
    { label: "Negatives", detail: `${story.wrong} wrong × ${fx(story.perWrong)}`, value: `−${fx(story.negatives)}`, start: Math.max(0, story.net), width: story.negatives, bar: "bg-rose-500 bg-[repeating-linear-gradient(135deg,transparent_0_4px,rgba(255,255,255,.25)_4px_8px)]", text: "text-rose-700" },
    { label: "Net score", detail: `of ${fx(story.max)} possible`, value: fx(story.net), start: 0, width: Math.max(0, story.net), bar: "bg-ink", text: "text-slate-900" },
  ];
  const fixed = recoverable !== undefined ? Math.min(story.max, story.net + recoverable) : null;
  return (
    <section id={id} aria-label="Score story" className={debriefCard}>
      <DebriefHeading eyebrow="Debrief" title="The score story" icon={Sparkles} sub="How every mark was won and lost, on the scale of the full paper." />
      <div className="mt-6 space-y-3.5">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 sm:grid-cols-[8rem_1fr_auto]">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900">{r.label}</p>
              <p className="truncate text-[10px] text-slate-500">{r.detail}</p>
            </div>
            <div className="relative h-7 overflow-hidden rounded-lg bg-slate-100">
              <div className={`absolute inset-y-0 rounded-lg ${r.bar} transition-[width] duration-700`} style={{ left: w(r.start), width: w(r.width) }} />
            </div>
            <p className={`w-16 text-right text-sm font-black tabular-nums ${r.text}`}>{r.value}</p>
          </div>
        ))}
        <p className="pl-[6.25rem] text-[11px] text-slate-500 sm:pl-[8.75rem]">
          {story.skipped} skipped question{story.skipped === 1 ? "" : "s"} · {fx(story.skipped * story.perCorrect)} marks not attempted
        </p>
      </div>

      <div className={`mt-6 flex gap-3 rounded-2xl border p-4 ${v.cls}`} role="note">
        <VIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="text-sm font-black">{verdict.title}</p>
          <p className="mt-1 text-sm leading-6 opacity-90">{verdict.body}</p>
        </div>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <WhatIf icon={ShieldCheck} label="With zero negatives" value={fx(story.withoutNegatives)} hint={`Had you left your ${story.wrong} wrong answers blank`} up={story.withoutNegatives - story.net} fmt={fx} />
        {fixed !== null
          ? <WhatIf icon={Zap} label={recoverableLabel} value={fx(fixed)} hint={recoverableHint} up={fixed - story.net} fmt={fx} />
          : <WhatIf icon={Zap} label="Every attempt right" value={fx(story.attempted * story.perCorrect)} hint={`Your ${story.attempted} attempts, all correct`} up={story.attempted * story.perCorrect - story.net} fmt={fx} />}
        <WhatIf icon={Gauge} label="Value of one attempt" value={`${story.valuePerAttempt >= 0 ? "+" : "−"}${fx(Math.abs(story.valuePerAttempt))}`} hint={`At ${story.accuracyPercent}% accuracy · break-even is ${story.breakEvenPercent}%`} />
      </dl>
    </section>
  );
}

function WhatIf({ icon: Icon, label, value, hint, up, fmt = f2 }: { icon: ComponentType<{ className?: string }>; label: string; value: string; hint: string; up?: number; fmt?: (n: number) => string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500"><Icon className="h-3.5 w-3.5" />{label}</dt>
      <dd className="mt-1 flex items-baseline gap-2">
        <span className="text-2xl font-black tabular-nums text-slate-900">{value}</span>
        {up !== undefined && up > 0.004 && <span className="text-xs font-bold text-emerald-600">+{fmt(up)}</span>}
      </dd>
      <dd className="text-[11px] leading-4 text-slate-500">{hint}</dd>
    </div>
  );
}

/** Per-subject marks against the maximum, with a one-tap route into that subject's mistakes. */
export function SubjectLedgerCard({ id, rows, onReview }: { id: string; rows: LedgerRow[]; onReview: (subject: string, what: "INCORRECT" | "UNANSWERED") => void }) {
  const worst = [...rows].sort((a, b) => b.lost - a.lost)[0];
  const timed = rows.some((r) => r.averageSeconds !== null);
  return (
    <section id={id} aria-label="By subject" className={debriefCard}>
      <DebriefHeading eyebrow="Subjects" title="Subject ledger" icon={Scale}
        sub={rows.length > 1 && worst?.lost > 0 ? <>Most marks left in <strong className="text-slate-700">{worst.subject}</strong> ({f2(worst.lost)} of {f2(worst.max)}).</> : "Marks won against what each subject offered."} />
      <ul className="mt-5 grid gap-x-10 lg:grid-cols-2">
        {rows.map((r) => (
          <li key={r.subject} className="border-t border-slate-100 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="font-bold text-slate-900">{r.subject}{r.subject === worst?.subject && rows.length > 1 && r.lost > 0 && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wider text-amber-800">Biggest gap</span>}</p>
              <p className="text-sm tabular-nums"><strong className={r.net < 0 ? "text-rose-700" : "text-slate-900"}>{f2(r.net)}</strong><span className="text-slate-400"> / {f2(r.max)}</span></p>
            </div>
            <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
              <div className="bg-emerald-500" style={{ width: `${(r.correct / r.total) * 100}%` }} />
              <div className="bg-rose-500" style={{ width: `${(r.wrong / r.total) * 100}%` }} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
              <span><strong className="text-slate-700">{r.accuracyPercent ?? "—"}{r.accuracyPercent !== null && "%"}</strong> accuracy</span>
              <span><strong className="text-slate-700">{r.attemptPercent}%</strong> attempted</span>
              <span>{r.correct} right · {r.wrong} wrong · {r.skipped} skipped</span>
              {r.negatives > 0 && <span className="text-rose-600">−{f2(r.negatives)} negatives</span>}
              {timed && r.averageSeconds !== null && <span>{r.averageSeconds}s per question</span>}
              <span className="ml-auto flex gap-1.5">
                {r.wrong > 0 && <button type="button" onClick={() => onReview(r.subject, "INCORRECT")} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-bold text-slate-700 hover:border-slate-900 hover:bg-slate-900 hover:text-white">Review {r.wrong} wrong<ArrowRight className="h-3 w-3" /></button>}
                {r.wrong === 0 && r.skipped > 0 && <button type="button" onClick={() => onReview(r.subject, "UNANSWERED")} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-bold text-slate-700 hover:border-slate-900 hover:bg-slate-900 hover:text-white">See {r.skipped} skipped<ArrowRight className="h-3 w-3" /></button>}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Time per question across the paper, stretch by stretch accuracy and the stamina call. */
export function PaceCard({ id, pace, byOutcome, slowest, costlyMistakes, onJump, labels }: {
  id: string; pace: PaceRead;
  byOutcome: { outcome: Outcome; count: number; averageSeconds: number }[];
  slowest: { position: number; subject: string; seconds: number; outcome: Outcome }[];
  costlyMistakes: number; onJump: (position: number) => void; labels: Record<Outcome, string>;
}) {
  const avgTop = `${100 - (pace.averageSeconds / pace.peakSeconds) * 100}%`;
  return (
    <section id={id} aria-label="Time analysis" className={debriefCard}>
      <DebriefHeading eyebrow="Pace & stamina" title="How your time ran" icon={Activity} sub={`Seconds on each question while it was on screen · ${pace.averageSeconds}s average · UPSC CDS allows about 60s.`} />
      <div className="relative mt-6 h-36 rounded-2xl bg-slate-50 p-3 pt-4" role="img" aria-label={`Time per question across the paper. Average ${pace.averageSeconds} seconds.`}>
        <div className="relative flex h-full items-end gap-px">
          {pace.bars.map((b) => (
            <div key={b.position} title={`Q${b.position} · ${formatMockSeconds(b.seconds)} · ${labels[b.outcome]}`}
              className={`min-w-0 flex-1 rounded-t-[2px] ${BAR[b.outcome]} ${b.seconds ? "" : "opacity-30"}`}
              style={{ height: `${Math.max(3, (b.seconds / pace.peakSeconds) * 100)}%` }} />
          ))}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 border-t border-dashed border-slate-900/50" style={{ top: avgTop }}>
            <span className="absolute -top-2.5 right-0 rounded bg-slate-900 px-1.5 text-[9px] font-bold text-white">avg {pace.averageSeconds}s</span>
          </div>
        </div>
      </div>
      <div className="mt-2 flex justify-between font-mono text-[10px] text-slate-400"><span>Q1</span><span>Q{pace.bars.at(-1)?.position}</span></div>

      <StaminaStrip pace={pace} />
      {costlyMistakes > 0 && (
        <p className="mt-3 flex gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm leading-6 text-rose-950">
          <AlertTriangle className="mt-1 h-4 w-4 shrink-0" />
          <span><strong>{costlyMistakes} wrong answer{costlyMistakes === 1 ? "" : "s"}</strong> took more than 1.5× your average. Long deliberation that still ends in a guess costs time and a negative mark — skip sooner.</span>
        </p>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Average time by result</h4>
          <dl className="mt-3 grid grid-cols-3 gap-2">
            {byOutcome.map((o) => (
              <div key={o.outcome} className="rounded-xl bg-slate-50 p-3">
                <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"><i className={`h-2 w-2 rounded-full ${BAR[o.outcome]}`} />{labels[o.outcome]}</dt>
                <dd className="mt-0.5 text-lg font-black tabular-nums text-slate-900">{o.count ? `${o.averageSeconds}s` : "—"}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Slowest questions</h4>
          <ul className="mt-2 divide-y divide-slate-100">
            {slowest.map((x) => (
              <li key={x.position}>
                <button type="button" onClick={() => onJump(x.position)} className="flex min-h-10 w-full items-center justify-between gap-2 text-left text-sm hover:text-blue-700">
                  <span><strong>Q{x.position}</strong> <span className="text-slate-500">· {x.subject}</span></span>
                  <span className="flex items-center gap-2"><i className={`h-2 w-2 rounded-full ${BAR[x.outcome]}`} aria-hidden /><span className="sr-only">{labels[x.outcome]}</span><span className="tabular-nums text-slate-600">{formatMockSeconds(x.seconds)}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Accuracy and attempt rate stretch by stretch, with the stamina call. */
export function StaminaStrip({ pace }: { pace: PaceRead }) {
  const Tone = pace.insight.tone === "steady" ? ShieldCheck : pace.insight.tone === "fatigue" ? BatteryLow : AlertTriangle;
  return (
    <>
        <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {pace.quarters.map((q) => (
            <li key={q.label} className="rounded-2xl border border-slate-200 p-3.5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">{q.label}</p>
              <p className="mt-1 text-xl font-black tabular-nums text-slate-900">{q.accuracyPercent !== null ? `${q.accuracyPercent}%` : "—"}</p>
              <p className="text-[11px] text-slate-500">accuracy · {q.attempted}/{q.total} attempted · {q.averageSeconds}s/q</p>
            </li>
          ))}
        </ol>

        <p className={`mt-4 flex gap-2.5 rounded-2xl border p-3.5 text-sm leading-6 ${pace.insight.tone === "steady" ? "border-emerald-200 bg-emerald-50 text-emerald-950" : "border-amber-200 bg-amber-50 text-amber-950"}`}>
          <Tone className="mt-1 h-4 w-4 shrink-0" />{pace.insight.text}
        </p>
    </>
  );
}
