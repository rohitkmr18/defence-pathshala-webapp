"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { useInView } from "framer-motion";
import { ArrowRight, BookmarkX, CalendarClock, History, Lock, Newspaper, Sparkles, TrendingUp } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { Reveal, Eyebrow } from "./motion";
import { sampleAttemptFor } from "./sampleAttempt";
import { useLandingExam } from "./landingExam";

const TREND = [48.6, 51.2, 50.1, 54.9, 58.89];

export default function CommandCentreSection() {
  const [exam] = useLandingExam();
  const chartRef = useRef<HTMLDivElement>(null);
  const inView = useInView(chartRef, { once: true, amount: 0.2 });
  const areaId = useId();
  const a = sampleAttemptFor(exam);
  const weak = [...a.subjects].sort((x, y) => x.accuracy - y.accuracy).slice(0, 3);
  const scale = a.maxMarks / 100;
  const trend = TREND.map((v) => v * scale);
  const lo = Math.min(...trend) * 0.92, hi = Math.max(...trend) * 1.04;
  const pts = trend.map((v, i) => [(i / (trend.length - 1)) * 300, 90 - ((v - lo) / (hi - lo)) * 80] as const);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const tile = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md";

  return (
    <section id="command" aria-labelledby="command-title" className="relative scroll-mt-20 bg-field py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Reveal><Eyebrow>Command · Your personal dashboard</Eyebrow></Reveal>
            <Reveal delay={0.05}><h2 id="command-title" className="mt-4 text-3xl font-black leading-tight tracking-tight text-ink sm:text-5xl">A dashboard that gives orders, <span className="text-blue-700">not just scores.</span></h2></Reveal>
            <Reveal delay={0.1}><p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">Every practice session and mock feeds one command centre. It remembers your weak areas across attempts, so each day starts with the one thing most worth doing.</p></Reveal>
          </div>
          <Reveal delay={0.15}>
            <Link href="/auth/login" onClick={() => trackLearningEvent("landing_cta_click", { section: "command", cta: "unlock_dashboard", exam })}
              className="group inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-5 py-3 font-bold text-white transition hover:bg-ink-3">
              <Lock className="h-4 w-4 text-brass-soft" aria-hidden />Unlock your dashboard, free<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid auto-rows-[minmax(10rem,auto)] gap-4 md:grid-cols-6">
          <Reveal className="flex min-w-0 flex-col gap-3 md:col-span-4 md:row-span-2">
            <div className="relative min-w-0 flex-1 overflow-hidden rounded-2xl bg-ink p-6 text-white shadow-xl">
              <div aria-hidden className="dp-blueprint absolute inset-0 opacity-70" />
              <div className="relative flex h-full flex-col">
                <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-brass-soft"><Sparkles className="h-3.5 w-3.5" aria-hidden />Next action</p>
                <p className="mt-3 max-w-md text-2xl font-black leading-snug sm:text-3xl">{a.nextTopic}</p>
                <p className="mt-2 text-sm text-slate-400">{a.nextReason}</p>
                <div className="mt-6 grid flex-1 items-end gap-5 sm:grid-cols-[1.3fr_1fr]">
                  <div ref={chartRef} className={inView ? "dp-chart-ready" : ""}>
                    <p className="flex items-center justify-between text-xs font-bold text-slate-300">Mock score trend <span className="inline-flex items-center gap-1 text-emerald-400"><TrendingUp className="h-3.5 w-3.5" aria-hidden />+{(trend[4] - trend[0]).toFixed(2)}</span></p>
                    <svg viewBox="0 0 300 100" className="mt-2 h-28 w-full overflow-visible" aria-hidden>
                      {[20, 50, 80].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="rgba(255,255,255,0.07)" />)}
                      <path className="dp-trend-area" d={`${path} L300,100 L0,100 Z`} fill={`url(#${areaId})`} />
                      <path className="dp-trend-line" pathLength={1} d={path} fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      {pts.map(([x, y], i) => <circle key={i} className="dp-trend-point" style={{ animationDelay: `${Math.round(i*270+200)}ms` }} cx={x} cy={y} r={i === pts.length - 1 ? 5 : 3} fill={i === pts.length - 1 ? "#e7c65a" : "#93c5fd"} />)}
                      <defs><linearGradient id={areaId} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" /><stop offset="100%" stopColor="#3b82f6" stopOpacity="0" /></linearGradient></defs>
                    </svg>
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">{["Mock 1", "2", "3", "4", "Mock 5"].map((l) => <span key={l}>{l}</span>)}</div>
                  </div>
                  <div className={`rounded-xl border border-white/10 bg-white/[0.04] p-4 ${inView ? "dp-chart-ready" : ""}`}>
                    <p className="text-xs font-bold text-slate-300">Recurring weak areas</p>
                    <ul className="mt-3 space-y-2.5">
                      {weak.map((s) => (
                        <li key={s.subject}>
                          <div className="flex justify-between text-xs"><span className="text-slate-300">{s.subject}</span><span className="font-bold tabular-nums text-amber-300">{s.accuracy.toFixed(0)}%</span></div>
                          <div className="mt-1 h-1.5 rounded-full bg-white/10"><div className="dp-trend-bar h-full origin-left rounded-full bg-amber-400" style={{ width: `${s.accuracy}%` }} /></div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <Link href="/current-affairs" className="group flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm outline-offset-4 transition-colors hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-blue-700">
              <span className="rounded-xl bg-amber-100 p-2.5 text-amber-950"><Newspaper className="size-4.5" aria-hidden /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-extrabold text-ink">Explore today’s current affairs</span><span className="mt-0.5 block text-xs text-slate-600">Browse all published editions by date.</span></span>
              <ArrowRight className="size-4 shrink-0 text-ink motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </Reveal>

          <Reveal delay={0.05} className="md:col-span-2">
            <div className={`${tile} h-full`}>
              <History className="h-5 w-5 text-blue-600" aria-hidden />
              <p className="mt-3 font-bold text-ink">Continue where you left off</p>
              <p className="mt-1 text-sm text-slate-600">Started on your phone? Pick up the same session or mock on any device.</p>
              <div className="mt-3 h-1.5 rounded-full bg-slate-100"><div className="h-full w-[58%] rounded-full bg-blue-600" /></div>
              <p className="mt-1.5 font-mono text-[10px] text-slate-500">Q 70 / 120 · 52 min left</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-2">
            <div className={`${tile} h-full`}>
              <BookmarkX className="h-5 w-5 text-rose-500" aria-hidden />
              <p className="mt-3 font-bold text-ink">Mistakes Vault</p>
              <p className="mt-1 text-sm text-slate-600">Every PYQ you get wrong waits here: understand it, re-practise it, mark it resolved.</p>
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-200">Understand → re-practise → resolve</p>
            </div>
          </Reveal>
          <Reveal delay={0.05} className="md:col-span-3">
            <div className={`${tile} h-full`}>
              <CalendarClock className="h-5 w-5 text-brass" aria-hidden />
              <p className="mt-3 font-bold text-ink">Your target, your timeline</p>
              <p className="mt-1 text-sm text-slate-600">Set your exam and attempt year once. Practice, mocks and the dashboard all follow it.</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-3">
            <div className={`${tile} h-full`}>
              <TrendingUp className="h-5 w-5 text-emerald-600" aria-hidden />
              <p className="mt-3 font-bold text-ink">Subject-wise accuracy, over time</p>
              <p className="mt-1 text-sm text-slate-600">Know which subjects are improving and which have quietly stalled, before the exam tells you.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
