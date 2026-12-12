"use client";

import { useRef, useState } from "react";
import { AnimatePresence, useMotionValueEvent, useScroll } from "framer-motion";
import { BarChart3, Crosshair, LayoutDashboard, Timer, RotateCcw } from "lucide-react";
import { m, useReducedMotion, Reveal, Eyebrow, EASE_OUT } from "./motion";
import { CommandVignette, DebriefVignette, DrillVignette, IntelVignette } from "./LoopVignettes";

const STEPS = [
  { code: "01", name: "Intel", title: "Decode what UPSC actually asks", text: "Every PYQ tagged by subject, topic and year. See the pattern before you study a single chapter.", icon: Crosshair, Vignette: IntelVignette, screen: "PYQ bank" },
  { code: "02", name: "Drill", title: "Train under exam conditions", text: "Topic practice when you are learning, full timed papers when you are testing, with the exact UPSC marking scheme.", icon: Timer, Vignette: DrillVignette, screen: "Mock player" },
  { code: "03", name: "Debrief", title: "Find where the marks leaked", text: "The moment you submit: score, accuracy, negatives lost, time per question and a map of every answer.", icon: BarChart3, Vignette: DebriefVignette, screen: "Mock report" },
  { code: "04", name: "Command", title: "Get the next mission, not just a score", text: "Your dashboard tracks weak areas across attempts and tells you what to revise next. Then the loop starts again.", icon: LayoutDashboard, Vignette: CommandVignette, screen: "Your dashboard" },
];

function Frame({ index }: { index: number }) {
  const reduce = useReducedMotion();
  const step = STEPS[index];
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_70px_-30px_rgba(10,22,40,0.45)]">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /></div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">{step.screen}</p>
      </div>
      <div className="relative min-h-[22rem] p-5">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={index} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: EASE_OUT }}>
            <step.Vignette />
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function DpLoopSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 30%", "end 70%"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)))));

  return (
    <section id="loop" aria-labelledby="loop-title" className="relative scroll-mt-20 bg-white py-20 sm:py-28" style={{ overflowX: "clip" }}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <Reveal><Eyebrow>The Defence Pathshala method</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h2 id="loop-title" className="mt-4 text-3xl font-black leading-tight tracking-tight text-ink sm:text-5xl">Intel. Drill. Debrief. Command.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="dp-description mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">Officers don&apos;t just study. They run a cycle, measure it and run it again. Every feature on Defence Pathshala is one step of that cycle.</p>
          </Reveal>
        </div>

        {/* Desktop: sticky scroll-story */}
        <div ref={ref} className="relative mt-14 hidden lg:grid lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="relative">
            <div aria-hidden className="absolute bottom-0 left-[1.4rem] top-0 w-px bg-slate-200">
              <m.div className="absolute inset-x-0 top-0 h-full origin-top bg-gradient-to-b from-brass to-blue-600" style={{ scaleY: scrollYProgress }} />
            </div>
            <ol>
              {STEPS.map((s, i) => (
                <li key={s.code} className="flex min-h-[62vh] items-center">
                  <div className={`relative flex gap-6 transition-opacity duration-500 ${active === i ? "opacity-100" : "opacity-35"}`}>
                    <span className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-500 ${active >= i ? "border-brass bg-ink text-brass-soft" : "border-slate-200 bg-white text-slate-400"}`}>
                      <s.icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass">{s.code} — {s.name}</p>
                      <h3 className="mt-2 text-2xl font-black tracking-tight text-ink">{s.title}</h3>
                      <p className="dp-description mt-3 max-w-md text-base leading-relaxed text-slate-600">{s.text}</p>
                      {i === STEPS.length - 1 && (
                        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-brass/10 px-3 py-1.5 text-xs font-bold text-[#8a6d10] ring-1 ring-brass/30"><RotateCcw className="h-3.5 w-3.5" aria-hidden />Back to Intel, on your weakest topic</p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative">
            <div className="sticky top-[18vh]"><Frame index={active} /></div>
          </div>
        </div>

        {/* Mobile and tablet: stacked cards */}
        <ol className="mt-10 space-y-5 lg:hidden">
          {STEPS.map((s, i) => (
            <Reveal key={s.code} as="li" delay={0.05}>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-start gap-4 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-brass bg-ink text-brass-soft"><s.icon className="h-4.5 w-4.5" aria-hidden /></span>
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass">{s.code} — {s.name}</p>
                    <h3 className="mt-1 text-xl font-black tracking-tight text-ink">{s.title}</h3>
                    <p className="dp-description mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                  </div>
                </div>
                <div className="border-t border-slate-100 bg-field p-4"><s.Vignette /></div>
                {i === STEPS.length - 1 && <p className="flex items-center gap-2 border-t border-slate-100 px-5 py-3 text-xs font-bold text-[#8a6d10]"><RotateCcw className="h-3.5 w-3.5" aria-hidden />Back to Intel, on your weakest topic</p>}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
