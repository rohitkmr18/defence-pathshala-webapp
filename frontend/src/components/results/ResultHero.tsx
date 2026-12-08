import type { ComponentType, ReactNode } from "react";
import { CheckCircle2, MinusCircle, XCircle } from "lucide-react";

export type ResultStat = { label: string; value: string; hint?: string; icon?: ComponentType<{ className?: string }> };

/**
 * The one results header used after every paper: DP mocks, AFCAT mocks and past UPSC papers / drills.
 * Ink with the blueprint grid, a brass score ring, net score, four stats and the correct/wrong/skipped strip.
 */
export default function ResultHero({
  eyebrow, title, subtitle, actions, score, max, decimals, scoringNote, delta, stats, outcome, recoverable, note, as: Heading = "h1",
}: {
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  score: number;
  max: number;
  /** Fixed decimals for score and max (DP mocks show 2); default trims whole numbers. */
  decimals?: number;
  scoringNote?: ReactNode;
  /** e.g. change since the previous attempt */
  delta?: ReactNode;
  stats: ResultStat[];
  outcome: { correct: number; incorrect: number; skipped: number };
  recoverable?: number;
  note?: ReactNode;
  as?: "h1" | "h2";
}) {
  const fmt = (n: number) => (decimals !== undefined ? n.toFixed(decimals) : Number.isInteger(n) ? String(n) : n.toFixed(2));
  return (
    <section aria-label="Score" className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-xl shadow-slate-900/10 sm:p-8">
      <div aria-hidden className="pointer-events-none dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-600/25 blur-[100px]" />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{`// ${eyebrow}`}</p>
          <Heading className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{title}</Heading>
          {subtitle && <p className="mt-1 text-xs text-slate-400 sm:text-sm">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
        <ScoreRing percent={max > 0 ? (score / max) * 100 : 0} />
        <div className="w-full min-w-0 flex-1 text-center sm:text-left">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Net score</p>
          <p className="mt-1 text-5xl font-black tabular-nums sm:text-6xl" data-testid="score">
            {fmt(score)}<span className="text-2xl font-bold text-slate-400"> / {fmt(max)}</span>
          </p>
          {scoringNote && <p className="mt-2 text-sm text-slate-300">{scoringNote}</p>}
          {delta && <div className="mt-3">{delta}</div>}
        </div>
      </div>

      <dl className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5">
            <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{Icon && <Icon className="h-3.5 w-3.5" />}{label}</dt>
            <dd className="mt-1 text-2xl font-black tabular-nums">{value}</dd>
            {hint && <dd className="text-[11px] text-slate-400">{hint}</dd>}
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs">
        <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-400" /><strong>{outcome.correct}</strong> Correct</span>
        <span className="flex items-center gap-1.5"><XCircle className="h-4 w-4 text-rose-400" /><strong>{outcome.incorrect}</strong> Wrong</span>
        <span className="flex items-center gap-1.5"><MinusCircle className="h-4 w-4 text-slate-300" /><strong>{outcome.skipped}</strong> Skipped</span>
        {recoverable !== undefined && recoverable > 0 && (
          <span className="rounded-lg bg-emerald-400/15 px-2.5 py-1 font-semibold text-emerald-300">+{fmt(recoverable)} recoverable marks on Easy/Moderate questions</span>
        )}
      </div>
      {note && <p className="mt-4 text-xs leading-5 text-slate-400">{note}</p>}
    </section>
  );
}

function ScoreRing({ percent }: { percent: number }) {
  const r = 52, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, percent));
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0 sm:h-36 sm:w-36" aria-hidden="true">
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="10" />
      <circle cx="60" cy="60" r={r} fill="none" stroke="#c9a227" strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${(p / 100) * c} ${c}`} transform="rotate(-90 60 60)" />
      <text x="60" y="57" textAnchor="middle" className="fill-white text-[22px] font-black">{Math.round(p)}%</text>
      <text x="60" y="76" textAnchor="middle" className="fill-slate-400 text-[9px] font-semibold uppercase tracking-widest">of max marks</text>
    </svg>
  );
}

/** Shared action button styles for the header. */
export const resultActionClass = {
  ghost: "inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-xs font-bold text-white hover:bg-white/10",
  solid: "inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brass px-3.5 text-xs font-black text-ink hover:bg-brass-soft",
};
