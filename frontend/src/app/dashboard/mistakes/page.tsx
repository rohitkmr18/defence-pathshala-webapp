"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/common/AppLink";
import { ArrowRight, BookOpenCheck, RefreshCcw } from "lucide-react";
import MathText from "@/components/common/MathText";
import type { LearnerIntelligence } from "@/lib/learner-intelligence";

export default function MistakesPage() {
  const [data, setData] = useState<LearnerIntelligence | null>(null);
  const [failed, setFailed] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);
  const subjects = useMemo(() => {
    const totals = new Map<string, number>();
    for (const group of data?.mistakes.groups || []) totals.set(group.subject, (totals.get(group.subject) || 0) + group.count);
    return [...totals.entries()].sort((a, b) => b[1] - a[1]);
  }, [data]);
  const groups = (data?.mistakes.groups || []).filter((group) => !subjectFilter || group.subject === subjectFilter);
  const recent = (data?.mistakes.recent || []).filter((m) => !subjectFilter || m.subject === subjectFilter);

  useEffect(() => {
    let active = true;
    fetch("/api/learner-intelligence", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Failed");
        return response.json();
      })
      .then((next: LearnerIntelligence) => {
        if (active) setData(next);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-field px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <section className="relative isolate overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
          <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{"// Mistakes Vault"}</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight">
                {data ? `${data.mistakes.unresolved} to fix` : "Understand, re-drill, resolve"}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                PYQs and completed mock mistakes stay here while your latest answer is wrong. A correct answer clears it.
              </p>
            </div>
            {data?.mistakes.practiceHref && (
              <Link href={data.mistakes.practiceHref}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-brass px-5 py-3 text-sm font-black text-ink hover:bg-brass-soft">
                <RefreshCcw className="h-4 w-4" /> Re-drill PYQ mistakes
              </Link>
            )}
          </div>
          {subjects.length > 1 && (
            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by subject">
              {[["All", data?.mistakes.unresolved || 0] as [string, number], ...subjects].map(([subject, count]) => {
                const value = subject === "All" ? null : subject;
                const on = subjectFilter === value;
                return (
                  <button key={subject} type="button" aria-pressed={on} onClick={() => setSubjectFilter(value)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${on ? "border-brass bg-brass text-ink" : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"}`}>
                    {subject} <span className="opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {groups.length > 0 && (
          <section className="mt-6 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-700">By topic</p>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {groups.slice(0, 12).map((group) => (
                <li key={`${group.source ?? "pyq"}-${group.exam}-${group.subject}-${group.topic}`} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{group.exam} · {group.subject}{group.source && (group.source === "full" ? " · Full mock" : " · Sectional")}</p>
                    <p className="truncate font-bold text-slate-900">{group.topic}</p>
                  </div>
                  <Link href={group.redrillHref} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-ink px-3 py-2 text-xs font-bold text-white hover:bg-slate-800">
                    {group.source ? `Review latest · ${group.count}` : `Re-drill ${group.count}`} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!data && !failed && (
          <div className="mt-6 h-48 animate-pulse rounded-3xl border border-slate-200 bg-white" />
        )}

        {failed && (
          <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-6">
            <p className="font-bold text-slate-900">Mistake history unavailable.</p>
            <p className="mt-1 text-sm text-slate-600">
              Your saved attempts have not been modified. Return to the dashboard
              or continue practice.
            </p>
          </div>
        )}

        {data && data.mistakes.recent.length === 0 && (
          <div className="mt-6 rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center">
            <BookOpenCheck className="mx-auto h-8 w-8 text-emerald-700" />
            <h2 className="mt-3 text-xl font-black text-slate-900">
              No unresolved mistakes
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
              Either you have not answered enough questions yet, or your latest
              attempts have resolved the earlier errors.
            </p>
            <Link
              href="/dashboard/practice"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white"
            >
              Start Practice
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {data && recent.length > 0 && (
          <section className="mt-6 space-y-3">
            <div className="flex items-center justify-between gap-4 px-1">
              <h2 className="text-lg font-black text-slate-900">Latest mistakes</h2>
              <span className="text-xs font-semibold text-slate-500">
                Showing {recent.length} most recent
              </span>
            </div>

            {recent.map((mistake) => (
              <article
                key={mistake.questionId}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {mistake.exam} · {mistake.subject} · {mistake.topic}{mistake.source && (mistake.source === "full" ? " · Full mock" : " · Sectional")}
                </p>
                <h3 className="mt-2 line-clamp-3 max-w-full overflow-hidden whitespace-pre-line text-base font-bold leading-relaxed text-slate-900 [overflow-wrap:anywhere] sm:text-lg">
                  <MathText text={mistake.question} />
                </h3>

                <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                  <span className="rounded-lg bg-rose-50 px-3 py-1.5 text-rose-700">
                    Your answer: {mistake.selectedOption}
                  </span>
                  {mistake.correctOption && (
                    <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-700">
                      Correct: {mistake.correctOption}
                    </span>
                  )}
                </div>

                {mistake.explanation && (
                  <details className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3">
                    <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-ink">Read explanation</summary>
                    <p className="pb-3 text-sm leading-relaxed whitespace-pre-line text-slate-700 [overflow-wrap:anywhere]"><MathText text={mistake.explanation} /></p>
                  </details>
                )}
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={mistake.understandHref}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"
                  >
                    {mistake.source ? "See Mock Analysis" : "Understand Answer"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {mistake.practiceHref && <Link
                    href={mistake.practiceHref}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700"
                  >
                    Practise Related PYQs
                  </Link>}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
