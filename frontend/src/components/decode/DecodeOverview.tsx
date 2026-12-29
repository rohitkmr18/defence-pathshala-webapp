"use client";

import { useState } from "react";
import Link from "@/components/common/AppLink";
import { useSearchParams } from "next/navigation";
import PracticeMockCta from "@/components/mock/PracticeMockCta";
import { ArrowRight, Check, Crosshair } from "lucide-react";
import type { DecodeExam } from "@/lib/decode-insights";
import { buildExploreUrl, buildPracticeUrl, decodeExams, parseFiltersFromSearchParams } from "@/lib/question-filters";
import type { SeparatePaperTabId } from "@/lib/exam-registry";

type TopicFilter = "all" | "recurring" | "every";

/** Combines several exams into one view: years are the union, counts and topics are summed. */
function mergeExams(list: DecodeExam[]): DecodeExam {
  if (list.length === 1) return list[0];
  const years = [...new Set(list.flatMap((e) => e.years))].sort((a, b) => a - b);
  const subjects = new Map<string, number[]>();
  const topics = new Map<string, { topic: string; subject: string; questions: number; years: Set<number> }>();
  for (const e of list) {
    for (const s of e.subjects) {
      const counts = subjects.get(s.subject) ?? years.map(() => 0);
      s.counts.forEach((n, i) => { counts[years.indexOf(e.years[i])] += n; });
      subjects.set(s.subject, counts);
    }
    for (const t of e.topics) {
      const key = `${t.subject}::${t.topic}`;
      const m = topics.get(key) ?? { topic: t.topic, subject: t.subject, questions: 0, years: new Set<number>() };
      m.questions += t.questions;
      t.years.forEach((y) => m.years.add(y));
      topics.set(key, m);
    }
  }
  const subjectRows = [...subjects.entries()]
    .map(([subject, counts]) => ({ subject, counts, total: counts.reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total);
  const topicRows = [...topics.values()]
    .map((t) => ({ topic: t.topic, subject: t.subject, questions: t.questions, yearsAsked: t.years.size, years: [...t.years].sort((a, b) => a - b), lastYear: Math.max(...t.years) }))
    .sort((a, b) => b.questions - a.questions || b.yearsAsked - a.yearsAsked);
  return {
    exam: list.map((e) => e.exam).join(" + "),
    years,
    subjects: subjectRows,
    max: Math.max(1, ...subjectRows.flatMap((s) => s.counts)),
    totalQuestions: list.reduce((a, e) => a + e.totalQuestions, 0),
    topicCount: topicRows.length,
    everyYearTopics: topicRows.filter((t) => t.yearsAsked === years.length).length,
    topics: topicRows,
  };
}

/**
 * Decode landing panel: year × subject heatmap and recurring topics, every cell and row one click from a Drill.
 * The exams live in the URL, so this panel, the filters below it and the drill the learner came from always agree.
 */
export default function DecodeOverview({ exams, paper, paperLabel }: { exams: DecodeExam[]; paper: SeparatePaperTabId | null; paperLabel: string }) {
  const context = parseFiltersFromSearchParams(useSearchParams());
  const [filter, setFilter] = useState<TopicFilter>("all");
  const [showAll, setShowAll] = useState(false);
  if (!exams.length) return null;
  const examIds = decodeExams(context.exams, exams.map((e) => e.exam));
  const data = mergeExams(exams.filter((e) => examIds.includes(e.exam)));
  // Newest year first, as the papers are usually read.
  const columns = data.years.map((year, i) => ({ year, i })).reverse();
  const toggleExam = (id: string) => {
    setShowAll(false);
    const next = examIds.includes(id) ? examIds.filter((x) => x !== id) : [...examIds, id];
    if (!next.length) return;
    // Only CDS papers have cycles, as in the filters below.
    const cycles = next.includes("CDS") ? context.cycles : [];
    window.history.pushState(null, "", buildExploreUrl({ ...context, exams: next, cycles, origin: "explore" }));
  };

  const drill = (extra: { subjects?: string[]; topics?: string[]; years?: number[] }) =>
    buildPracticeUrl({ exams: examIds, ...extra, paper: paper ?? undefined, origin: "decode", returnTo: buildExploreUrl({ exams: examIds, paper: paper ?? undefined }) });

  const span = data.years.length;
  const half = Math.ceil(span / 2);
  const topics = data.topics.filter((t) => filter === "all" || (filter === "every" ? t.yearsAsked === span : t.yearsAsked >= half));
  const shown = showAll ? topics : topics.slice(0, 10);
  const subjects = data.subjects.slice(0, 10);

  return (
    <section aria-label="Decode overview" className="space-y-5">
      <div className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-xl shadow-slate-900/10 sm:p-7">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
        <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-600/25 blur-[100px]" />
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{`// Decode · ${paperLabel}`}</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">What UPSC keeps asking</h1>
        <p className="dp-description mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
          Every count below is a real PYQ from the published papers. Click any cell or topic to drill exactly those questions.
        </p>
        {exams.length > 1 && (
          <div className="mt-5" role="group" aria-label="Exams (choose one or more)">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Exams · pick one or more</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {exams.map((e) => {
                const on = examIds.includes(e.exam);
                return (
                  <button key={e.exam} type="button" aria-pressed={on} onClick={() => toggleExam(e.exam)}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${on ? "border-brass bg-brass text-ink" : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"}`}>
                    {on && <Check className="h-3.5 w-3.5" aria-hidden />}
                    {e.exam}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <dl className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            ["PYQs", data.totalQuestions.toLocaleString("en-IN")],
            ["Years", `${data.years[0]}–${data.years[span - 1]}`],
            ["Topics", String(data.topicCount)],
            ["Asked every year", String(data.everyYearTopics)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{k}</dt>
              <dd className="mt-1 text-2xl font-black tracking-tight">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <PracticeMockCta exams={examIds} paper={paper} />

      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-700">Recurrence heatmap</p>
            <h2 className="mt-1 text-lg font-black text-slate-900">Questions per subject, per year</h2>
          </div>
          <p className="text-xs text-slate-500">Darker = more questions. Click a cell to drill it.</p>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-separate border-spacing-1 text-xs">
            <caption className="sr-only">{data.exam} questions by subject (rows) and year (columns, newest first)</caption>
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-10 w-40 bg-white text-left font-semibold text-slate-500">Year</th>
                {columns.map(({ year }) => <th key={year} scope="col" className="font-mono font-semibold text-slate-500" title={String(year)}>{String(year).slice(2)}</th>)}
                <th scope="col" className="text-right font-semibold text-slate-500">Total</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s) => (
                <tr key={s.subject}>
                  <th scope="row" className="sticky left-0 z-10 max-w-[9rem] truncate bg-white pr-2 text-left font-bold text-slate-800">
                    <Link href={drill({ subjects: [s.subject] })} className="hover:text-blue-700 hover:underline">{s.subject}</Link>
                  </th>
                  {columns.map(({ i }) => {
                    const count = s.counts[i];
                    const alpha = count ? 0.15 + 0.85 * (count / data.max) : 0;
                    const label = `${s.subject}, ${data.years[i]}: ${count} question${count === 1 ? "" : "s"}`;
                    return (
                      <td key={data.years[i]} className="p-0">
                        {count ? (
                          <Link href={drill({ subjects: [s.subject], years: [data.years[i]] })} aria-label={`Drill ${label}`} title={label}
                            className="flex h-8 items-center justify-center rounded-md font-mono font-bold transition hover:ring-2 hover:ring-ink focus-visible:outline-2 focus-visible:outline-ink"
                            style={{ background: `rgba(201,162,39,${alpha})`, color: alpha > 0.55 ? "#0b1120" : "#475569" }}>
                            {count}
                          </Link>
                        ) : (
                          <span title={label} className="flex h-8 items-center justify-center rounded-md bg-slate-50 text-slate-300">·</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="pl-2 text-right font-mono font-bold text-slate-900">{s.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-700">High-yield topics</p>
            <h2 className="mt-1 text-lg font-black text-slate-900">Topics that come back</h2>
          </div>
          <div className="flex gap-1.5" role="group" aria-label="Topic filter">
            {([["all", "All"], ["recurring", `${half}+ of ${span} years`], ["every", "Every year"]] as [TopicFilter, string][]).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setShowAll(false); }}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${filter === id ? "border-ink bg-ink text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {shown.length ? (
          <ul className="mt-4 divide-y divide-slate-100">
            {shown.map((t) => (
              <li key={`${t.subject}-${t.topic}`} className="flex items-center gap-3 py-3 first:pt-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900">{t.topic}</p>
                  <p className="text-xs text-slate-500">{t.subject} · last asked {t.lastYear}</p>
                </div>
                <div className="hidden w-36 shrink-0 sm:block" title={`Asked in ${t.yearsAsked} of ${span} years`}>
                  <div className="flex gap-0.5" aria-hidden>
                    {Array.from({ length: span }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < t.yearsAsked ? "bg-brass" : "bg-slate-200"}`} />)}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">{t.yearsAsked} of {span} years</p>
                </div>
                <span className="w-12 shrink-0 text-right font-mono text-sm font-black text-slate-900">{t.questions}</span>
                <Link href={drill({ subjects: [t.subject], topics: [t.topic] })}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-ink px-3 py-2 text-xs font-bold text-white hover:bg-slate-800">
                  <Crosshair className="h-3.5 w-3.5" /> Drill
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">No topic meets this filter yet.</p>
        )}
        {topics.length > 10 && (
          <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:underline">
            {showAll ? "Show top 10" : `Show all ${topics.length}`} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </section>
  );
}
