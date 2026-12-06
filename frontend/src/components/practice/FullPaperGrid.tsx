"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle2, CircleDashed, Clock, LogIn, PlayCircle, RotateCcw } from "lucide-react";
import { AVAILABLE_FULL_PAPERS, type FullPaperDefinition } from "./FullPaperHero";
import type { LearnerIntelligence } from "@/lib/learner-intelligence";
import { fullPaperKey } from "@/lib/learner-intelligence";
import type { SeparatePaperTabId } from "@/lib/exam-registry";
import { authUrl } from "@/lib/auth-redirect";

type Status = LearnerIntelligence["fullPapers"][string] | undefined;

interface Props {
  paperTab?: SeparatePaperTabId;
  initialExam?: string;
  onStart: (paper: FullPaperDefinition) => void;
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

/** Every past paper as a tile with the learner's status: not started, in progress (resume) or done (score). */
export default function FullPaperGrid({ paperTab, initialExam, onStart }: Props) {
  const pathname = usePathname();
  const papers = useMemo(() => AVAILABLE_FULL_PAPERS.filter((p) => (p.paperTab ?? null) === (paperTab ?? null)), [paperTab]);
  const exams = useMemo(() => [...new Set(papers.map((p) => p.exam))], [papers]);
  const [exam, setExam] = useState<string>(() => exams.find((e) => e.toLowerCase() === initialExam?.toLowerCase()) ?? "all");
  const [state, setState] = useState<{ papers: LearnerIntelligence["fullPapers"] | null; guest: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/learner-intelligence${paperTab ? `?paper=${paperTab}` : ""}`, { cache: "no-store" })
      .then(async (r) => {
        if (!active) return;
        if (r.status === 401) return setState({ papers: null, guest: true });
        if (!r.ok) return setState({ papers: null, guest: false });
        const data = (await r.json()) as LearnerIntelligence;
        setState({ papers: data.fullPapers ?? {}, guest: false });
      })
      .catch(() => active && setState({ papers: null, guest: false }));
    return () => { active = false; };
  }, [paperTab]);

  const statusOf = (p: FullPaperDefinition): Status => state?.papers?.[fullPaperKey({ exam: p.exam, year: p.year, cycle: p.cycle, paperTab: p.paperTab })];
  const shown = papers.filter((p) => exam === "all" || p.exam === exam);
  const years = [...new Set(shown.map((p) => p.year))].sort((a, b) => b - a);
  const done = shown.filter((p) => (statusOf(p)?.completed ?? 0) > 0).length;
  const open = shown.filter((p) => statusOf(p)?.inProgress).length;

  return (
    <section aria-label="Past papers" className="space-y-5">
      <div className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-xl shadow-slate-900/10 sm:p-6">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{"// Full paper"}</p>
        <h2 className="mt-2 text-2xl font-black tracking-tight">Sit a past paper, exam conditions</h2>
        <p className="mt-1 max-w-xl text-sm text-slate-300">Timed, every question in the official order, marked with UPSC&apos;s negative marking.</p>
        {state?.papers && (
          <p className="mt-4 text-sm font-bold text-white">
            {done} of {shown.length} done{open ? <span className="text-brass-soft"> · {open} in progress</span> : null}
          </p>
        )}
        {state?.guest && (
          <Link href={authUrl("/auth/login", pathname)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brass-soft hover:underline">
            <LogIn className="h-4 w-4" /> Sign in to see which papers you have done
          </Link>
        )}
        {exams.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Exam">
            {["all", ...exams].map((e) => (
              <button key={e} type="button" aria-pressed={exam === e} onClick={() => setExam(e)}
                className={`min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${exam === e ? "border-brass bg-brass text-ink" : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"}`}>
                {e === "all" ? "All exams" : e}
              </button>
            ))}
          </div>
        )}
      </div>

      {years.map((year) => (
        <div key={year}>
          <h3 className="mb-2.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{year}</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shown.filter((p) => p.year === year).map((p) => (
              <PaperTile key={p.id} paper={p} status={statusOf(p)} loading={!state} onStart={onStart} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function PaperTile({ paper, status, loading, onStart }: { paper: FullPaperDefinition; status: Status; loading: boolean; onStart: (p: FullPaperDefinition) => void }) {
  const questions = paper.attemptableQuestions ?? paper.questions;
  const inProgress = status?.inProgress;
  const completed = status?.completed ?? 0;
  const pct = inProgress && inProgress.total ? Math.round((inProgress.answered / inProgress.total) * 100) : 0;
  const button = "inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition";

  return (
    <li className={`flex flex-col rounded-2xl border bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.04)] ${inProgress ? "border-amber-300" : completed ? "border-emerald-200" : "border-slate-200"}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="font-black leading-snug text-slate-900">{paper.label}</p>
        {loading ? (
          <span className="h-5 w-16 animate-pulse rounded-full bg-slate-100" aria-hidden />
        ) : inProgress ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800"><Clock className="h-3 w-3" aria-hidden />In progress</span>
        ) : completed ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800"><CheckCircle2 className="h-3 w-3" aria-hidden />Done{completed > 1 ? ` ×${completed}` : ""}</span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500"><CircleDashed className="h-3 w-3" aria-hidden />Not started</span>
        )}
      </div>
      <p className="mt-1 text-xs text-slate-500">{questions} questions · {paper.duration} · {paper.marks} marks</p>

      {inProgress ? (
        <div className="mt-3">
          <div className="flex justify-between text-[11px] font-semibold text-slate-600"><span>{inProgress.answered} of {inProgress.total} answered</span><span>{pct}%</span></div>
          <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-500" style={{ width: `${pct}%` }} /></div>
        </div>
      ) : completed && status?.lastScore !== null && status?.lastScore !== undefined ? (
        <p className="mt-3 text-sm text-slate-700">
          Last score <span className="font-black text-slate-900">{fmt(status.lastScore)}</span><span className="text-slate-400"> / {paper.marks}</span>
          {completed > 1 && status.bestScore !== null && <span className="text-xs text-slate-500"> · best {fmt(status.bestScore)}</span>}
        </p>
      ) : null}
      {paper.availabilityNote && <p className="mt-2 text-[11px] leading-4 text-amber-700">{paper.availabilityNote}</p>}

      <div className="mt-auto flex gap-2 pt-4">
        {inProgress ? (
          <>
            <Link href={inProgress.resumeHref} className={`${button} bg-ink text-white hover:bg-slate-800`}><PlayCircle className="h-4 w-4" />Resume</Link>
            <button type="button" onClick={() => onStart(paper)} className={`${button} flex-none border border-slate-200 px-3 text-slate-700 hover:bg-slate-50`} aria-label={`Start ${paper.label} again`}><RotateCcw className="h-4 w-4" /></button>
          </>
        ) : completed ? (
          <>
            {status?.lastAnalysisHref && <Link href={status.lastAnalysisHref} className={`${button} border border-slate-200 text-slate-800 hover:bg-slate-50`}>Review</Link>}
            <button type="button" onClick={() => onStart(paper)} className={`${button} bg-ink text-white hover:bg-slate-800`}><RotateCcw className="h-4 w-4" />Retake</button>
          </>
        ) : (
          <button type="button" onClick={() => onStart(paper)} className={`${button} bg-brass text-ink hover:bg-brass-soft`}>Start paper</button>
        )}
      </div>
    </li>
  );
}
