"use client";

import { useState } from "react";
import Link from "next/link";
import { trackLearningEvent } from "@/lib/learning-events";
import { BAND, BTN_BRASS, Heading, Lead, LINK, NAVY, WRAP } from "./ui";
import { sampleAttemptFor, type SampleAttempt } from "./sampleAttempt";
import { examLinks, useLandingExam } from "./landingExam";

const TABS = [
  { id: "leaks", label: "Where marks leaked" },
  { id: "negatives", label: "Negative marking" },
  { id: "time", label: "Time per question" },
  { id: "map", label: "Question map" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function Bar({ pct, className, delay = 0 }: { pct: number; className: string; delay?: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div className={`dp-grow h-full rounded-full ${className}`} style={{ width: `${Math.max(2, Math.min(100, pct))}%`, animationDelay: `${delay}s` }} />
    </div>
  );
}

function Leaks({ a }: { a: SampleAttempt }) {
  const sorted = [...a.subjects].sort((x, y) => x.accuracy - y.accuracy);
  const tone = (i: number, acc: number) => (i < 2 ? "bg-rose-600" : acc >= 80 ? "bg-emerald-600" : "bg-amber-400");
  return (
    <div className="space-y-4">
      {sorted.map((s, i) => (
        <div key={s.subject}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-semibold">{s.subject}</span>
            <span className="flex shrink-0 items-baseline gap-3 whitespace-nowrap text-xs tabular-nums text-ink/75"><span>{s.correct} right, {s.wrong} wrong<span className="hidden sm:inline">, {s.skipped} skipped</span></span><strong className={`w-8 text-right text-sm font-semibold ${i < 2 ? "text-rose-600" : "text-emerald-700"}`}>{s.accuracy.toFixed(0)}%</strong></span>
          </div>
          <div className="mt-1.5"><Bar pct={s.accuracy} delay={i * 0.06} className={tone(i, s.accuracy)} /></div>
        </div>
      ))}
      <p className="dp-description rounded-xl bg-brass-soft/30 px-4 py-3 text-[15px]"><strong>{sorted[0].subject}</strong> cost you the most accuracy. It becomes your next revision target.</p>
    </div>
  );
}

function Negatives({ a }: { a: SampleAttempt }) {
  const max = a.rawScore;
  const bySubject = [...a.subjects].sort((x, y) => y.negatives - x.negatives);
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          { label: "Marks earned", value: `+${a.rawScore.toFixed(2)}`, cls: "text-emerald-700 bg-emerald-600/10 ring-emerald-600/25", h: 100 },
          { label: "Lost to negatives", value: `−${a.negatives.toFixed(2)}`, cls: "text-rose-600 bg-rose-600/[0.07] ring-rose-600/25", h: (a.negatives / max) * 100 },
          { label: "Final score", value: a.score.toFixed(2), cls: "text-white bg-ink ring-ink", h: (a.score / max) * 100 },
        ].map((c, i) => (
          <div key={c.label} className="flex flex-col justify-end">
            <div className="flex h-28 items-end justify-center">
              <div style={{ height: `${Math.max(8, c.h)}%`, animationDelay: `${i * 0.12}s` }}
                className={`dp-grow-y w-12 sm:w-16 ${i === 0 ? "bg-emerald-600" : i === 1 ? "bg-rose-600" : "bg-ink"}`} />
            </div>
            <div className={`mt-2 rounded-md px-2 py-2 ring-1 ${c.cls}`}><p className="text-base font-semibold tabular-nums sm:text-lg">{c.value}</p><p className="text-xs opacity-80">{c.label}</p></div>
          </div>
        ))}
      </div>
      <div>
        <p className="text-[13px] font-medium text-ink/75">Negatives by subject, {a.wrongLabel} per wrong answer</p>
        <ul className="mt-2 grid gap-x-10 sm:grid-cols-2">
          {bySubject.map((s) => (
            <li key={s.subject} className="flex items-center justify-between border-b border-ink/15 py-2 text-sm"><span className="">{s.subject}</span><span className="font-semibold tabular-nums text-rose-600">−{s.negatives.toFixed(2)}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Time({ a }: { a: SampleAttempt }) {
  const pace = Math.round((a.minutes * 60) / a.totalQuestions);
  const max = Math.max(...a.subjects.map((s) => s.avgSeconds), pace) * 1.1;
  return (
    <div className="space-y-4">
      <p className="dp-description text-sm text-ink/75">Exam pace for this paper: <strong className="">{pace}s per question</strong> ({a.minutes} min ÷ {a.totalQuestions} questions).</p>
      <div className="relative space-y-3">
        {a.subjects.map((s, i) => (
          <div key={s.subject} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm">
            <span className="truncate font-semibold text-ink/75">{s.subject}</span>
            <div className="relative">
              <Bar pct={(s.avgSeconds / max) * 100} delay={i * 0.06} className={s.avgSeconds > pace ? "bg-rose-600" : "bg-emerald-600"} />
              <span aria-hidden className="absolute -top-1 h-4.5 w-0.5 rounded bg-ink" style={{ left: `${(pace / max) * 100}%` }} />
            </div>
            <span className={`text-right text-xs font-semibold tabular-nums ${s.avgSeconds > pace ? "text-rose-600" : ""}`}>{s.avgSeconds}s</span>
          </div>
        ))}
      </div>
      <p className="flex items-center gap-2 text-xs text-ink/75"><span className="h-3 w-0.5 bg-ink" />Black line: exam pace. Red bars: subjects that ate into your time.</p>
    </div>
  );
}

function QMap({ a }: { a: SampleAttempt }) {
  return (
    <div>
      <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(20,minmax(0,1fr))]">
        {a.map.map((q, i) => (
          <span key={i} title={`Q${i + 1}, ${q.subject}, ${q.outcome}`}
            className={`flex aspect-square items-center justify-center rounded-md text-[11px] font-semibold ${q.outcome === "correct" ? "bg-emerald-700 text-white" : q.outcome === "wrong" ? "bg-rose-600 text-white" : "bg-slate-100 text-ink/75"}`}>
            {i + 1}
          </span>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-ink/75">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 bg-emerald-600" />Correct {a.correct}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 bg-rose-600" />Wrong {a.wrong}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 bg-field ring-1 ring-ink/30" />Skipped {a.skipped}</span>
        <span className="text-ink/75">In your own report, tap a question to review it with its explanation.</span>
      </div>
    </div>
  );
}

export default function DebriefSection({ capfEvaluation }: { capfEvaluation: boolean }) {
  const [exam] = useLandingExam();
  const [tab, setTab] = useState<TabId>("leaks");
  const a = sampleAttemptFor(exam);
  const links = examLinks(exam);

  return (
    <section id="debrief" aria-labelledby="debrief-title" className={`scroll-mt-20 ${NAVY} [--accent:var(--color-blue-400)] ${BAND}`}>
      <div className={`${WRAP} grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center lg:gap-20`}>
        <div className="min-w-0">
          <Heading id="debrief-title" accent="end at submit.">Your mock doesn’t</Heading>
          <Lead className="mt-6 text-slate-300">A score tells you how you did. The debrief tells you why. Every full mock and sectional test is broken down the moment you finish.</Lead>
          <dl className="mt-7 divide-y divide-white/20 border-y border-white/20">
            {[
              ["Real marking", "The exact UPSC scheme, negatives included."],
              ["Filtered review", "Only what you got wrong, skipped or marked."],
              ["Attempt history", "Retake a mock and compare it with your last attempt."],
            ].map(([term, detail]) => (
              <div key={term} className="grid gap-x-5 py-3.5 min-[420px]:grid-cols-[8.5rem_1fr]">
                <dt className="text-[17px] font-semibold">{term}</dt><dd className="text-[17px] leading-relaxed text-slate-300">{detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-col gap-3 sm:items-start">
            <Link href={links.mocks} onClick={() => trackLearningEvent("landing_cta_click", { section: "debrief", cta: "dp_mock_tests", exam })} className={BTN_BRASS}>
              {links.nda ? links.mockLabel : "Premium Mock Tests"}
            </Link>
            <p className="text-[15px] leading-relaxed text-slate-300">The first one is free with the 30 coins you get at sign-up. After that, coin packs start at ₹99.</p>
          </div>
        </div>

        <div className="min-w-0 overflow-hidden rounded-3xl bg-white text-ink">
          <div className="flex items-baseline justify-between gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
            <p className="min-w-0 text-[15px] font-semibold leading-snug sm:text-base">{a.title}</p>
            <p className="shrink-0 text-[15px] font-semibold tabular-nums">{a.score.toFixed(2)}<span className="font-normal text-ink/75"> / {a.maxMarks}</span></p>
          </div>
          <div role="tablist" aria-label="Debrief views" className="mt-3 flex gap-6 overflow-x-auto border-b border-ink/20 px-5 [scrollbar-width:none] sm:px-7 [&::-webkit-scrollbar]:hidden">
            {TABS.map((t) => (
              <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} aria-controls="debrief-panel"
                onClick={() => { setTab(t.id); trackLearningEvent("landing_demo_interact", { tab: t.id }); }}
                className={`min-h-12 shrink-0 border-b-[3px] text-sm font-semibold transition-colors ${tab === t.id ? "border-ink" : "border-transparent text-ink/70 hover:text-ink"}`}>
                {t.label}
              </button>
            ))}
          </div>
          <div id="debrief-panel" role="tabpanel" className="p-5 sm:min-h-[25.5rem] sm:p-7">
            <div key={`${tab}-${exam}`}>
              {tab === "leaks" && <Leaks a={a} />}
              {tab === "negatives" && <Negatives a={a} />}
              {tab === "time" && <Time a={a} />}
              {tab === "map" && <QMap a={a} />}
            </div>
          </div>
        </div>
      </div>

      {capfEvaluation && (
        <div className={`${WRAP} mt-16 lg:mt-24`}>
          <div className="grid gap-5 border-t border-white/20 pt-8 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
            <div>
              <h3 className="font-black tracking-[-0.03em] text-[1.5rem] leading-tight sm:text-[1.9rem]">Writing CAPF Paper II? Get your answer marked.</h3>
              <p className="mt-2 max-w-[38rem] text-[17px] leading-relaxed text-slate-300">Type it or photograph your handwritten page. See where marks went and what to fix in the next one.</p>
            </div>
            <Link href="/dashboard/capf-paper-2?tab=evaluate" onClick={() => trackLearningEvent("landing_cta_click", { section: "debrief", cta: "capf_p2_evaluation", exam })} className={`${LINK} justify-self-start text-[17px] text-brass-soft`}>Evaluate an answer</Link>
          </div>
        </div>
      )}
    </section>
  );
}
