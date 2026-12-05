"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { ArrowRight, GitCompareArrows, ListFilter, Target } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { m, useReducedMotion, Reveal, Eyebrow, EASE_OUT } from "./motion";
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
  const reduce = useReducedMotion();
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
      <m.div className={`h-full rounded-full ${className}`} initial={reduce ? false : { width: 0 }} animate={{ width: `${Math.max(2, Math.min(100, pct))}%` }} transition={{ duration: 0.7, ease: EASE_OUT, delay }} />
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
            <span className="font-mono text-xs tabular-nums text-slate-500">{s.correct}✓ {s.wrong}✗ {s.skipped}– · <strong className={i < 2 ? "text-amber-600" : "text-emerald-600"}>{s.accuracy.toFixed(0)}%</strong> · net {s.net.toFixed(2)}</span>
          </div>
          <div className="mt-1.5"><Bar pct={s.accuracy} delay={i * 0.06} className={tone(i, s.accuracy)} /></div>
        </div>
      ))}
      <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200"><strong>{sorted[0].subject}</strong> cost you the most accuracy. It becomes your next revision target.</p>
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
              <m.div initial={{ height: 0 }} animate={{ height: `${Math.max(8, c.h)}%` }} transition={{ duration: 0.7, ease: EASE_OUT, delay: i * 0.15 }}
                className={`w-12 rounded-t-lg sm:w-16 ${i === 0 ? "bg-emerald-400" : i === 1 ? "bg-rose-400" : "bg-ink"}`} />
            </div>
            <div className={`mt-2 rounded-xl px-2 py-2 ring-1 ${c.cls}`}><p className="text-base font-black tabular-nums sm:text-lg">{c.value}</p><p className="text-[10px] font-semibold uppercase tracking-wide opacity-80">{c.label}</p></div>
          </div>
        ))}
      </div>
      <div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Negatives by subject · {a.wrongLabel} per wrong answer</p>
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {bySubject.map((s) => (
            <li key={s.subject} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"><span className="text-slate-700">{s.subject}</span><span className="font-mono font-bold tabular-nums text-rose-600">−{s.negatives.toFixed(2)}</span></li>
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
      <p className="text-sm text-slate-600">Exam pace for this paper: <strong className="text-ink">{pace}s per question</strong> ({a.minutes} min ÷ {a.totalQuestions} questions).</p>
      <div className="relative space-y-3">
        {a.subjects.map((s, i) => (
          <div key={s.subject} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm">
            <span className="truncate font-semibold text-slate-700">{s.subject}</span>
            <div className="relative">
              <Bar pct={(s.avgSeconds / max) * 100} delay={i * 0.06} className={s.avgSeconds > pace ? "bg-rose-400" : "bg-blue-500"} />
              <span aria-hidden className="absolute -top-1 h-4.5 w-0.5 rounded bg-brass" style={{ left: `${(pace / max) * 100}%` }} />
            </div>
            <span className={`text-right font-mono text-xs font-bold tabular-nums ${s.avgSeconds > pace ? "text-rose-600" : "text-slate-600"}`}>{s.avgSeconds}s</span>
          </div>
        ))}
      </div>
      <p className="flex items-center gap-2 text-xs text-slate-500"><span className="h-3 w-0.5 rounded bg-brass" />Brass line: exam pace. Red bars: subjects that ate into your time.</p>
    </div>
  );
}

function QMap({ a }: { a: SampleAttempt }) {
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(20,minmax(0,1fr))]">
        {a.map.map((q, i) => (
          <m.span key={i} title={`Q${i + 1} · ${q.subject} · ${q.outcome}`}
            initial={reduce ? false : { opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25, delay: i * 0.004 }}
            className={`flex aspect-square items-center justify-center rounded-md text-[9px] font-bold ${q.outcome === "correct" ? "bg-emerald-100 text-emerald-800" : q.outcome === "wrong" ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-400"}`}>
            {i + 1}
          </m.span>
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

export default function DebriefSection() {
  const [exam] = useLandingExam();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<TabId>("leaks");
  const a = sampleAttemptFor(exam);
  const links = examLinks(exam);

  return (
    <section id="debrief" aria-labelledby="debrief-title" className="relative scroll-mt-20 overflow-hidden bg-ink py-20 text-white sm:py-28">
      <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0" />
      <div aria-hidden className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <Reveal><Eyebrow tone="dark">Debrief · Post-mock analysis</Eyebrow></Reveal>
          <Reveal delay={0.05}><h2 id="debrief-title" className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">Your mock doesn&apos;t end at submit.</h2></Reveal>
          <Reveal delay={0.1}><p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">A score tells you how you did. A debrief tells you why, and what to do about it. Every attempt is broken down the moment you submit.</p></Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="mt-12 grid gap-5 lg:grid-cols-[1fr_17rem]">
            <div className="overflow-hidden rounded-3xl bg-white text-slate-900 shadow-2xl ring-1 ring-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">Mock report</p>
                  <p className="truncate text-sm font-bold text-ink sm:text-base">{a.title}</p>
                </div>
                <p className="font-mono text-xs font-bold tabular-nums text-ink">{a.score.toFixed(2)} <span className="text-slate-400">/ {a.maxMarks}</span></p>
              </div>
              <div role="tablist" aria-label="Debrief views" className="flex gap-1 overflow-x-auto border-b border-slate-100 px-3 py-2">
                {TABS.map((t) => (
                  <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} aria-controls="debrief-panel"
                    onClick={() => { setTab(t.id); trackLearningEvent("landing_demo_interact", { tab: t.id }); }}
                    className={`min-h-10 shrink-0 rounded-lg px-3 text-xs font-bold transition sm:text-sm ${tab === t.id ? "bg-ink text-white" : "text-slate-500 hover:bg-slate-100 hover:text-ink"}`}>
                    {t.label}
                  </button>
                ))}
              </div>
              <div id="debrief-panel" role="tabpanel" className="min-h-[22rem] p-5 sm:p-6">
                <AnimatePresence mode="wait" initial={false}>
                  <m.div key={`${tab}-${exam}`} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.25 }}>
                    {tab === "leaks" && <Leaks a={a} />}
                    {tab === "negatives" && <Negatives a={a} />}
                    {tab === "time" && <Time a={a} />}
                    {tab === "map" && <QMap a={a} />}
                  </m.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {[
                { icon: Target, title: "Recoverable marks", text: "See how many marks sit in the topics you can fix fastest." },
                { icon: ListFilter, title: "Filtered review", text: "Review only wrong, skipped or marked questions, subject by subject." },
                { icon: GitCompareArrows, title: "Attempt history", text: "Retake a mock and see it compared with your previous attempt." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <Icon className="h-5 w-5 text-brass-soft" aria-hidden />
                  <p className="mt-2 font-bold text-white">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{text}</p>
                </div>
              ))}
              {links.mocks ? (
                <Link href={links.mocks} onClick={() => trackLearningEvent("landing_cta_click", { section: "debrief", cta: "dp_mock_tests", exam })}
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brass px-5 py-3 font-bold text-ink transition hover:bg-brass-soft sm:col-span-3 lg:col-span-1">
                  DP Mock Tests <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              ) : (
                <span className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 px-5 py-3 font-bold text-slate-400 sm:col-span-3 lg:col-span-1">NDA DP Mocks coming soon</span>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
