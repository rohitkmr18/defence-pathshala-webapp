"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { HomeCourses } from "@/lib/learn/home";
import { trackLearningEvent } from "@/lib/learning-events";
import { BAND, BTN, BTN_BLUE, Heading, Lead, LINK, RING, WRAP } from "./ui";
import { CirculationScene, MotionGraphScene, RedoxScene } from "./TrapScenes";

/** Each subject keeps its colour from the courses page, laid flat. */
const BG: Record<string, string> = { physics: "#1b3a8a", biology: "#0f514c", chemistry: "#6b3410" };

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
  // The choices have gone, so focus moves to the reason and a screen reader reads it out.
  const reason = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (solved) reason.current?.focus({ preventScroll: true }); }, [solved]);
  const track = (cta: string) => trackLearningEvent("landing_cta_click", { section: "courses", cta, course: course.sku });
  return (
    <li className="flex w-[86%] shrink-0 snap-center flex-col min-[520px]:w-[21rem] lg:w-auto lg:shrink">
      <div style={{ background: BG[trap.sku] }} className="flex flex-1 flex-col rounded-2xl p-5 text-white sm:p-7">
        <div className="h-40 sm:h-44"><trap.Scene solved={solved} /></div>
        <p id={`trap-${trap.sku}`} className="mt-4 min-h-[5.2rem] text-xl font-[550] leading-snug tracking-[-0.01em]">{trap.ask}</p>
        {/* The reason takes the place of the choices, so the panel keeps its height and holds no blank space. */}
        <div className="mt-4 min-h-[6.6rem]">
          {solved ? (
            <p ref={reason} tabIndex={-1} className="text-[17px] leading-[1.45] outline-none"><strong className="font-[650] text-brass-soft">{right ? `Correct, ${trap.options[trap.answer]}.` : `It’s ${trap.options[trap.answer]}, not ${trap.options[picked]}.`}</strong> {trap.why}</p>
          ) : (
            <div role="group" aria-labelledby={`trap-${trap.sku}`} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${trap.options.length}, minmax(0, 1fr))` }}>
              {trap.options.map((option, i) => (
                <button key={option} type="button" onClick={() => { setPicked(i); trackLearningEvent("landing_course_trap", { course: trap.sku, correct: i === trap.answer }); }}
                  className={`min-h-14 cursor-pointer rounded-xl bg-white text-lg font-[650] text-ink transition-colors hover:bg-slate-200 ${RING}`}>{option}</button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-baseline justify-between gap-3 pt-5">
        <h3 className="text-[1.75rem] font-[680] leading-none tracking-[-0.035em]">{course.title}</h3>
        <p className="text-[1.75rem] font-[680] leading-none tabular-nums tracking-[-0.035em]">{price}</p>
      </div>
      <p className="mt-2.5 text-[15px] text-ink/80 sm:text-base">{course.videos} videos, {course.readings} revision sheets, {course.mcqs} MCQs</p>
      <Link href={`${page}#free-lesson`} onClick={() => track("free_lesson")} className={`${BTN_BLUE} mt-4`}>Start lesson 1 free</Link>
      <Link href={page} onClick={() => track("view_course")} className={`${LINK} mt-1 self-center`}>See the {course.title} course</Link>
    </li>
  );
}

/** Three courses, each shown by a question it settles, then the one price for all of them. */
export default function CoursesShowcase({ base, price, accessDays, next, combo, list }: HomeCourses) {
  return (
    <section id="courses" aria-labelledby="courses-title" className={`scroll-mt-16 bg-field text-ink ${BAND}`}>
      <div className={WRAP}>
        <Heading id="courses-title" className="max-w-[13em]">Science courses, {price} a subject.</Heading>
        <Lead className="mt-5 text-ink/80">Short animated lessons for NDA, CDS, CAPF and AFCAT, with a revision sheet and a quiz after each one. The first lesson is free, with no sign-in.</Lead>
      </div>
      {/* Phones and tablets swipe sideways, so three courses take one screen instead of three. */}
      <ul aria-label="Science courses" className="mx-auto mt-10 flex max-w-[80rem] snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 lg:mt-14 lg:grid lg:grid-cols-3 lg:gap-8 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        {TRAPS.map((trap) => {
          const course = list.find((c) => c.sku === trap.sku);
          return course ? <TrapCard key={trap.sku} trap={trap} course={course} base={base} price={price} /> : null;
        })}
      </ul>
      <div className={`${WRAP} mt-10 sm:mt-14`}>
        <div className="flex flex-col gap-6 rounded-2xl bg-ink p-6 text-white sm:p-9 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-[1.75rem] font-[680] leading-[1.1] tracking-[-0.035em] sm:text-[2.4rem]">All three for {combo.price}</h3>
            <p className="mt-2 text-[17px] leading-relaxed text-slate-300">{combo.separate} if you buy them one by one. One payment, {accessDays} days of access.</p>
          </div>
          <Link href={`${base}/learn/courses#combo`} onClick={() => trackLearningEvent("landing_cta_click", { section: "courses", cta: "combo" })} className={`${BTN} bg-white text-ink hover:bg-slate-200`}>Get all three</Link>
        </div>
        {next && <p className="mt-6 text-[17px]"><strong className="font-[650]">{next} is coming next</strong>, in the same format.</p>}
      </div>
    </section>
  );
}
