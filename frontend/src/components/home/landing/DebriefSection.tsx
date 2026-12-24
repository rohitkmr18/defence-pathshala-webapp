"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, PenLine } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { BAND, BTN_BRASS, Heading, Lead, RING, WRAP } from "./ui";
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
  const tone = (i: number, acc: number) => (i < 2 ? "bg-amber-400" : acc >= 80 ? "bg-emerald-500" : "bg-blue-500");
  return (
    <div className="space-y-4">
      {sorted.map((s, i) => (
        <div key={s.subject}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-bold text-slate-800">{s.subject}</span>
            <span className="whitespace-nowrap text-xs tabular-nums text-slate-500">{s.correct}✓ {s.wrong}✗ {s.skipped}– · <strong className={i < 2 ? "text-amber-600" : "text-emerald-600"}>{s.accuracy.toFixed(0)}%</strong> · net {s.net.toFixed(2)}</span>
          </div>
          <div className="mt-1.5"><Bar pct={s.accuracy} delay={i * 0.06} className={tone(i, s.accuracy)} /></div>
        </div>
      ))}
      <p className="dp-description rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200"><strong>{sorted[0].subject}</strong> cost you the most accuracy. It becomes your next revision target.</p>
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
          { label: "Marks earned", value: `+${a.rawScore.toFixed(2)}`, cls: "text-emerald-700 bg-emerald-50 ring-emerald-200", h: 100 },
          { label: "Lost to negatives", value: `−${a.negatives.toFixed(2)}`, cls: "text-rose-700 bg-rose-50 ring-rose-200", h: (a.negatives / max) * 100 },
          { label: "Final score", value: a.score.toFixed(2), cls: "text-white bg-ink ring-ink", h: (a.score / max) * 100 },
        ].map((c, i) => (
          <div key={c.label} className="flex flex-col justify-end">
            <div className="flex h-28 items-end justify-center">
              <div style={{ height: `${Math.max(8, c.h)}%`, animationDelay: `${i * 0.12}s` }}
                className={`dp-grow-y w-12 rounded-t-lg sm:w-16 ${i === 0 ? "bg-emerald-400" : i === 1 ? "bg-rose-400" : "bg-ink"}`} />
            </div>
            <div className={`mt-2 rounded-xl px-2 py-2 ring-1 ${c.cls}`}><p className="text-base font-semibold tabular-nums sm:text-lg">{c.value}</p><p className="text-xs opacity-80">{c.label}</p></div>
          </div>
        ))}
      </div>
      <div>
        <p className="text-[13px] font-medium text-slate-600">Negatives by subject · {a.wrongLabel} per wrong answer</p>
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {bySubject.map((s) => (
            <li key={s.subject} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"><span className="text-slate-700">{s.subject}</span><span className="font-semibold tabular-nums text-rose-600">−{s.negatives.toFixed(2)}</span></li>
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
      <p className="dp-description text-sm text-slate-600">Exam pace for this paper: <strong className="text-ink">{pace}s per question</strong> ({a.minutes} min ÷ {a.totalQuestions} questions).</p>
      <div className="relative space-y-3">
        {a.subjects.map((s, i) => (
          <div key={s.subject} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm">
            <span className="truncate font-semibold text-slate-700">{s.subject}</span>
            <div className="relative">
              <Bar pct={(s.avgSeconds / max) * 100} delay={i * 0.06} className={s.avgSeconds > pace ? "bg-rose-400" : "bg-blue-500"} />
              <span aria-hidden className="absolute -top-1 h-4.5 w-0.5 rounded bg-brass" style={{ left: `${(pace / max) * 100}%` }} />
            </div>
            <span className={`text-right text-xs font-semibold tabular-nums ${s.avgSeconds > pace ? "text-rose-600" : "text-slate-600"}`}>{s.avgSeconds}s</span>
          </div>
        ))}
      </div>
      <p className="flex items-center gap-2 text-xs text-slate-500"><span className="h-3 w-0.5 rounded bg-brass" />Brass line: exam pace. Red bars: subjects that ate into your time.</p>
    </div>
  );
}

function QMap({ a }: { a: SampleAttempt }) {
  return (
    <div>
      <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(20,minmax(0,1fr))]">
        {a.map.map((q, i) => (
          <span key={i} title={`Q${i + 1} · ${q.subject} · ${q.outcome}`}
            className={`flex aspect-square items-center justify-center rounded-md text-[9px] font-bold ${q.outcome === "correct" ? "bg-emerald-100 text-emerald-800" : q.outcome === "wrong" ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-400"}`}>
            {i + 1}
          </span>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-emerald-200" />Correct {a.correct}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-rose-200" />Wrong {a.wrong}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-slate-200" />Skipped {a.skipped}</span>
        <span className="text-slate-400">Tap any question to review it with the explanation.</span>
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
    <section id="debrief" aria-labelledby="debrief-title" className={`relative scroll-mt-20 overflow-hidden bg-ink text-white ${BAND}`}>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50rem_30rem_at_15%_70%,#14315f_0%,transparent_70%)]" />
      <div className={`relative ${WRAP} grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-16`}>
        <div className="min-w-0">
          <Heading id="debrief-title">Your mock doesn&apos;t end at submit.</Heading>
          <Lead dark className="mt-5">A score tells you how you did. The debrief tells you why. Every full mock and sectional test is broken down the moment you finish.</Lead>
          <dl className="mt-7 divide-y divide-white/10 border-y border-white/10">
            {[
              ["Real marking", "The exact UPSC scheme, negatives included."],
              ["Filtered review", "Only what you got wrong, skipped or marked."],
              ["Attempt history", "Retake a mock and compare it with your last attempt."],
            ].map(([term, detail]) => (
              <div key={term} className="grid gap-x-5 py-3.5 min-[420px]:grid-cols-[8.5rem_1fr]">
                <dt className="text-[15px] font-semibold">{term}</dt><dd className="text-[15px] leading-relaxed text-slate-300">{detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-col gap-3 sm:items-start">
            <Link href={links.mocks} onClick={() => trackLearningEvent("landing_cta_click", { section: "debrief", cta: "dp_mock_tests", exam })} className={BTN_BRASS}>
              {links.nda ? links.mockLabel : "Take your first mock free"}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <p className="text-[13px] leading-relaxed text-slate-400">Sign-up gives you 30 coins, enough for one full mock. Coin packs start at ₹99.</p>
          </div>
        </div>

        <div className="min-w-0 overflow-hidden rounded-3xl bg-white text-slate-900 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.8)]">
          <div className="flex items-baseline justify-between gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
            <p className="min-w-0 truncate text-[15px] font-semibold tracking-tight text-ink sm:text-base">{a.title}</p>
            <p className="shrink-0 text-[15px] font-semibold tabular-nums text-ink">{a.score.toFixed(2)}<span className="font-normal text-slate-500"> / {a.maxMarks}</span></p>
          </div>
          <div role="tablist" aria-label="Debrief views" className="mt-3 flex gap-1 overflow-x-auto border-b border-slate-100 px-3 pb-3 [scrollbar-width:none] sm:px-5 [&::-webkit-scrollbar]:hidden">
            {TABS.map((t) => (
              <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} aria-controls="debrief-panel"
                onClick={() => { setTab(t.id); trackLearningEvent("landing_demo_interact", { tab: t.id }); }}
                className={`min-h-10 shrink-0 rounded-lg px-3 text-[13px] font-semibold transition-colors ${RING} ${tab === t.id ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-100 hover:text-ink"}`}>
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
        <div className={`relative ${WRAP} mt-12 sm:mt-16`}>
          <Link href="/dashboard/capf-paper-2?tab=evaluate" onClick={() => trackLearningEvent("landing_cta_click", { section: "debrief", cta: "capf_p2_evaluation", exam })}
            className={`group flex flex-col gap-4 rounded-3xl bg-white/[0.06] p-5 ring-1 ring-white/10 transition-colors hover:bg-white/10 sm:flex-row sm:items-center sm:gap-6 sm:p-7 ${RING}`}>
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brass-soft text-ink"><PenLine aria-hidden className="size-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold tracking-[-0.02em]">Writing CAPF Paper II? Get your answer marked.</span>
              <span className="mt-1 block text-[15px] leading-relaxed text-slate-300">Type it or photograph your handwritten page. See where marks went and what to fix in the next one.</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-2 text-[15px] font-semibold text-brass-soft">Evaluate an answer<ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" /></span>
          </Link>
        </div>
      )}
    </section>
  );
}
