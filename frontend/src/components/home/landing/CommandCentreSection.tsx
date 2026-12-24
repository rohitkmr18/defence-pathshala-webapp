"use client";

import Link from "next/link";
import { useId } from "react";
import { ArrowRight } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { sampleAttemptFor } from "./sampleAttempt";
import { useLandingExam } from "./landingExam";
import { BAND, BTN_INK, Heading, Lead, WRAP } from "./ui";

const TREND = [48.6, 51.2, 50.1, 54.9, 58.89];
const LOOP = [
  { name: "Intel", text: "See what UPSC actually asks." },
  { name: "Drill", text: "Practise by topic, then against the clock." },
  { name: "Debrief", text: "Find where the marks went." },
  { name: "Command", text: "Get the next thing to revise, and go again." },
];

/** The method and the dashboard in one place: four steps, then the screen that runs them. */
export default function CommandCentreSection() {
  const [exam] = useLandingExam();
  const areaId = useId();
  const a = sampleAttemptFor(exam);
  const weak = [...a.subjects].sort((x, y) => x.accuracy - y.accuracy).slice(0, 3);
  const trend = TREND.map((v) => (v * a.maxMarks) / 100);
  const lo = Math.min(...trend) * 0.92, hi = Math.max(...trend) * 1.04;
  const pts = trend.map((v, i) => [6 + (i / (trend.length - 1)) * 288, 90 - ((v - lo) / (hi - lo)) * 80] as const);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const tile = "rounded-3xl bg-white p-5 ring-1 ring-slate-200/80 sm:p-6";

  return (
    <section id="command" aria-labelledby="command-title" className={`scroll-mt-20 bg-field ${BAND}`}>
      <div className={WRAP}>
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
          <Heading id="command-title" className="text-ink">A dashboard that gives orders, not just scores.</Heading>
          <Lead>Every practice session and mock feeds one place. It remembers your weak areas, so each day starts with the one thing most worth doing.</Lead>
        </div>

        <ol className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-slate-300 lg:grid-cols-4">
          {LOOP.map((step, i) => (
            <li key={step.name} className={`pt-4 ${i > 1 ? "max-lg:border-t max-lg:border-slate-300" : ""}`}>
              <p className="text-lg font-semibold tracking-[-0.02em] text-ink"><span className="mr-2 tabular-nums text-[#8a6d10]">{i + 1}</span>{step.name}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-4 lg:grid-cols-3 lg:gap-5">
          <div className="flex min-w-0 flex-col rounded-3xl bg-ink p-5 text-white sm:p-8 lg:col-span-2 lg:row-span-2">
            <p className="text-sm font-medium text-brass-soft">Today&apos;s next action</p>
            <p className="mt-2 max-w-xl text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-[2rem]">{a.nextTopic}</p>
            <p className="mt-2 text-sm text-slate-400">{a.nextReason}</p>
            <div className="mt-8 grid flex-1 items-end gap-8 sm:grid-cols-[1.35fr_1fr]">
              <div>
                <p className="flex items-baseline justify-between text-sm font-medium text-slate-300">Mock score trend<span className="font-semibold tabular-nums text-emerald-400">+{(trend[4] - trend[0]).toFixed(2)}</span></p>
                <svg viewBox="0 0 300 100" className="mt-3 w-full overflow-visible" aria-hidden>
                  {[20, 50, 80].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="#fff" strokeOpacity=".08" />)}
                  <path d={`${path} L294,100 L6,100 Z`} fill={`url(#${areaId})`} />
                  <path d={path} fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 5.5 : 3} fill={i === pts.length - 1 ? "#e3c766" : "#93c5fd"} />)}
                  <defs><linearGradient id={areaId} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3b82f6" stopOpacity=".35" /><stop offset="1" stopColor="#3b82f6" stopOpacity="0" /></linearGradient></defs>
                </svg>
                <div className="mt-2 flex justify-between text-xs tabular-nums text-slate-400">{["Mock 1", "2", "3", "4", "Mock 5"].map((l) => <span key={l}>{l}</span>)}</div>
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-slate-300">Weak areas that keep coming back</p>
                <ul className="mt-3 space-y-3">
                  {weak.map((s) => (
                    <li key={s.subject}>
                      <div className="flex justify-between text-[13px]"><span className="text-slate-200">{s.subject}</span><span className="font-semibold tabular-nums text-amber-300">{s.accuracy.toFixed(0)}%</span></div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-amber-400" style={{ width: `${s.accuracy}%` }} /></div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className={tile}>
            <h3 className="text-xl font-semibold tracking-[-0.02em] text-ink">Mistakes Vault</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-600">Every PYQ you get wrong waits here until you understand it, practise it again and mark it resolved.</p>
          </div>
          <div className={tile}>
            <h3 className="text-xl font-semibold tracking-[-0.02em] text-ink">Continue on any device</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-600">Started on your phone? Pick up the same session or mock on a laptop.</p>
            <div className="mt-4 h-1.5 rounded-full bg-slate-100"><div className="h-full w-[58%] rounded-full bg-blue-600" /></div>
            <p className="mt-2 text-xs tabular-nums text-slate-500">Question 70 of 120, 52 min left</p>
          </div>
        </div>
        <Link href="/auth/login" onClick={() => trackLearningEvent("landing_cta_click", { section: "command", cta: "unlock_dashboard", exam })} className={`${BTN_INK} mt-8 w-full sm:w-auto`}>
          Set up your free dashboard<ArrowRight className="size-4 text-brass-soft transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
