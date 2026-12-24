"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import type { HomeCourses } from "@/lib/learn/home";
import { trackLearningEvent } from "@/lib/learning-events";
import { BAND, BTN_BLUE, Heading, Lead, LINK, RING, WRAP } from "./ui";
import { CirculationScene, MotionGraphScene, RedoxScene } from "./TrapScenes";

/** The colours each subject wears on the courses page. */
const BG: Record<string, string> = {
  physics: "radial-gradient(120% 90% at 85% 10%, #285ff2 0%, #16294a 48%, #0a1628 100%)",
  biology: "radial-gradient(120% 90% at 85% 10%, #0f766e 0%, #103a3a 48%, #0a1628 100%)",
  chemistry: "radial-gradient(120% 90% at 85% 10%, #b45309 0%, #3f2a14 48%, #0a1628 100%)",
};

/** One exam trap per course, the same questions the course trailers open with. */
const TRAPS: { sku: HomeCourses["list"][number]["sku"]; ask: string; options: string[]; answer: number; why: string; Scene: typeof RedoxScene }[] = [
  { sku: "physics", ask: "A car speeds up steadily from rest to 4 m/s in 3 s. How far does it go?", options: ["4 m", "6 m", "12 m"], answer: 1, why: "The area under a velocity–time graph is the displacement. Read the graph and skip the formula.", Scene: MotionGraphScene },
  { sku: "chemistry", ask: "Zn + Cu²⁺ → Zn²⁺ + Cu. Which one is the oxidising agent?", options: ["Zn", "Cu²⁺"], answer: 1, why: "Whatever gains electrons is the oxidising agent. Cu²⁺ gains two.", Scene: RedoxScene },
  { sku: "biology", ask: "True or false? Every artery carries oxygen-rich blood.", options: ["True", "False"], answer: 1, why: "Arteries carry blood away from the heart. The pulmonary artery carries oxygen-poor blood to the lungs.", Scene: CirculationScene },
];

function TrapCard({ trap, course, base, price }: { trap: (typeof TRAPS)[number]; course: HomeCourses["list"][number]; base: string; price: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const page = `${base}/learn/courses/${course.sku}`;
  const solved = picked !== null;
  const right = picked === trap.answer;
  const track = (cta: string) => trackLearningEvent("landing_cta_click", { section: "courses", cta, course: course.sku });
  return (
    <li className="flex w-[86%] shrink-0 snap-center flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_60px_-30px_rgb(10_22_40/0.45)] ring-1 ring-slate-200 min-[520px]:w-[21rem] lg:w-auto lg:shrink">
      <div style={{ background: BG[trap.sku] }} className="flex flex-1 flex-col p-5 text-white sm:p-7">
        <div className="h-40 sm:h-44"><trap.Scene solved={solved} /></div>
        <p id={`trap-${trap.sku}`} className="mt-4 min-h-[4.7rem] lg:min-h-[3.2rem] text-lg font-medium leading-snug">{trap.ask}</p>
        <div role="group" aria-labelledby={`trap-${trap.sku}`} className="mt-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${trap.options.length}, minmax(0, 1fr))` }}>
          {trap.options.map((option, i) => {
            const correct = solved && i === trap.answer;
            const wrong = solved && i === picked && !right;
            return (
              <button key={option} type="button" disabled={solved} aria-pressed={picked === i}
                onClick={() => { setPicked(i); trackLearningEvent("landing_course_trap", { course: trap.sku, correct: i === trap.answer }); }}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-base font-semibold ring-1 transition-colors ${RING} ${correct ? "bg-brass-soft text-ink ring-brass-soft" : wrong ? "bg-rose-600 text-white ring-rose-600" : solved ? "text-slate-300/60 ring-white/15" : "ring-white/45 hover:bg-white hover:text-ink"}`}>
                {option}{correct && <Check aria-hidden className="size-4" strokeWidth={3} />}{wrong && <X aria-hidden className="size-4" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
        <p role="status" className="mt-3 min-h-[4.9rem] text-[15px] leading-relaxed text-slate-300">
          {solved ? <><strong className="font-semibold text-white">{right ? "Correct. " : "That is the trap. "}</strong>{trap.why}</> : "Pick an answer to see the idea move."}
        </p>
      </div>
      <div className="p-5 sm:p-7">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-black tracking-[-0.03em] text-[1.75rem] leading-none">{course.title}</h3>
          <p className="text-[1.75rem] font-semibold leading-none tabular-nums tracking-[-0.03em]">{price}</p>
        </div>
        <p className="mt-3 min-h-[2.9rem] text-[15px] text-ink/80 lg:min-h-0">{course.videos} videos, {course.readings} revision sheets, {course.mcqs} MCQs</p>
        <div className="mt-5 grid gap-2">
          <Link href={`${page}#free-lesson`} onClick={() => track("free_lesson")} className={BTN_BLUE}>Start lesson 1 free</Link>
          <Link href={page} onClick={() => track("view_course")} className={`${LINK} justify-center text-[15px]`}>What’s in the {course.title} course</Link>
        </div>
      </div>
    </li>
  );
}

export default function CoursesShowcase({ base, price, accessDays, next, list }: HomeCourses) {
  return (
    <section id="courses" aria-labelledby="courses-title" className={`scroll-mt-20 bg-field text-ink ${BAND}`}>
      <div className={WRAP}>
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-20">
          <div>
            <Heading id="courses-title" accent="you can see.">Science</Heading>
          </div>
          <Lead>Physics, Chemistry and Biology for NDA, CDS, CAPF and AFCAT. Short animated lessons, a revision sheet and a quiz after each one. {price} per subject, once, for {accessDays} days. The first lesson is free, with no sign-in.</Lead>
        </div>
      </div>
      {/* Phones and tablets swipe sideways, so three courses take one screen instead of three. */}
      <ul aria-label="Science courses" className="mx-auto mt-10 flex max-w-[76rem] snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 [scrollbar-width:none] sm:px-8 lg:mt-14 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        {TRAPS.map((trap) => {
          const course = list.find((c) => c.sku === trap.sku);
          return course ? <TrapCard key={trap.sku} trap={trap} course={course} base={base} price={price} /> : null;
        })}
      </ul>
      <div className={`${WRAP} mt-3 flex flex-wrap items-center justify-between gap-x-8 gap-y-2`}>
        {next && <p className="text-[17px]"><strong className="font-semibold">{next} is coming next</strong>, in the same format.</p>}
        <Link href={`${base}/learn/courses`} onClick={() => trackLearningEvent("landing_cta_click", { section: "courses", cta: "all_courses" })}
          className={`${LINK} text-[17px]`}>Compare all courses</Link>
      </div>
    </section>
  );
}
