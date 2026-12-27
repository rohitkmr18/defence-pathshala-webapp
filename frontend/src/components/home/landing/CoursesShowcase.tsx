"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { HomeCourses } from "@/lib/learn/home";
import { trackLearningEvent } from "@/lib/learning-events";
import { BAND, BTN_BLUE, Heading, Lead, LINK, RING, WRAP } from "./ui";
import css from "./home.module.css";
import { CirculationScene, MotionGraphScene, RedoxScene } from "./TrapScenes";

/** One exam trap per course, the same questions the course trailers open with. */
const TRAPS: { sku: HomeCourses["list"][number]["sku"]; ask: string; options: string[]; answer: number; why: string; Scene: typeof RedoxScene }[] = [
  { sku: "physics", ask: "A car speeds up steadily from rest to 4 m/s in 3 s. How far does it go?", options: ["4 m", "6 m", "12 m"], answer: 1, why: "The area under a velocity–time graph is the displacement. Read the graph and skip the formula.", Scene: MotionGraphScene },
  { sku: "chemistry", ask: "Zn + Cu²⁺ → Zn²⁺ + Cu. Which one is the oxidising agent?", options: ["Zn", "Cu²⁺"], answer: 1, why: "Whatever gains electrons is the oxidising agent. Cu²⁺ gains two.", Scene: RedoxScene },
  { sku: "biology", ask: "True or false? Every artery carries oxygen-rich blood.", options: ["True", "False"], answer: 1, why: "Arteries carry blood away from the heart. The pulmonary artery carries oxygen-poor blood to the lungs.", Scene: CirculationScene },
];

const FRAME = "relative grid lg:min-h-[37rem] lg:grid-cols-[1fr_1.35fr] lg:items-center";
const PICTURE = "relative aspect-[4/3] max-lg:-mx-5 max-lg:max-h-[24rem] max-lg:w-[calc(100%+2.5rem)] sm:max-lg:mx-0 sm:max-lg:w-full lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[64%] lg:aspect-auto";

/** A picture lit on navy that melts into the page: above the words on a phone, beside them on a desktop. */
function Picture({ sku, faded = false }: { sku: string; faded?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- small static renders
  return <img src={`/home/${sku}.webp`} alt="" width={1200} height={900} loading="lazy" className={`${css.stage} absolute inset-0 size-full object-cover transition-opacity duration-500 ${faded ? "opacity-10" : ""}`} />;
}

function Trap({ trap, course, base }: { trap: (typeof TRAPS)[number]; course: HomeCourses["list"][number]; base: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const page = `${base}/learn/courses/${course.sku}`;
  const solved = picked !== null;
  const right = picked === trap.answer;
  // The choices have gone, so focus moves to the reason and a screen reader reads it out.
  const reason = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (solved) reason.current?.focus({ preventScroll: true }); }, [solved]);
  const track = (cta: string) => trackLearningEvent("landing_cta_click", { section: "courses", cta, course: course.sku });
  return (
    <div className={FRAME}>
      {/* The scene sets the question; the diagram that settles it takes its place once answered. */}
      <div className={PICTURE}>
        <Picture sku={trap.sku} faded={solved} />
        <div className={`absolute inset-0 px-5 py-6 transition-opacity duration-500 sm:px-10 lg:inset-y-16 lg:left-[24%] lg:px-4 ${solved ? "" : "opacity-0"}`}><trap.Scene solved={solved} /></div>
      </div>
      <div className="relative max-lg:-mt-6 lg:max-w-[29rem] lg:py-14">
        <p id={`trap-${trap.sku}`} className="text-pretty text-[1.6rem] font-[560] leading-[1.15] tracking-[-0.03em] sm:text-[2.1rem]">{trap.ask}</p>
        {/* The reason takes the place of the choices, so the panel keeps its height. */}
        <div className="mt-5 min-h-[6rem]">
          {solved ? (
            <p ref={reason} tabIndex={-1} className="text-[17px] leading-[1.45] outline-none sm:text-xl sm:leading-[1.45]"><strong className="font-[650] text-brass-soft">{right ? `Correct, ${trap.options[trap.answer]}.` : `It’s ${trap.options[trap.answer]}, not ${trap.options[picked]}.`}</strong> {trap.why}</p>
          ) : (
            <div role="group" aria-labelledby={`trap-${trap.sku}`} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${trap.options.length}, minmax(0, 1fr))` }}>
              {trap.options.map((option, i) => (
                <button key={option} type="button" onClick={() => { setPicked(i); trackLearningEvent("landing_course_trap", { course: trap.sku, correct: i === trap.answer }); }}
                  className={`${css.pane} min-h-14 cursor-pointer rounded-xl text-lg font-semibold backdrop-blur-sm transition-colors hover:bg-white/10 ${RING}`}>{option}</button>
              ))}
            </div>
          )}
        </div>
        <p className="mt-2 text-[17px] text-slate-300 lg:mt-6">{course.videos} short videos, {course.minutes} minutes in total. {course.readings} revision sheets and {course.mcqs} MCQs.</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
          <Link href={`${page}#free-lesson`} onClick={() => track("free_lesson")} className={`${BTN_BLUE} max-sm:w-full`}>Start lesson 1 free</Link>
          <Link href={page} onClick={() => track("view_course")} className={`${LINK} max-sm:mx-auto`}>See the {course.title} course</Link>
        </div>
      </div>
    </div>
  );
}

/** Three courses and the next one, all named and priced at once. The chosen one opens on a question it settles. */
export default function CoursesShowcase({ base, price, next, list }: HomeCourses) {
  const shown = TRAPS.flatMap((trap) => { const course = list.find((c) => c.sku === trap.sku); return course ? [{ trap, course }] : []; });
  const tabs = [...shown.map(({ course }) => ({ id: course.sku as string, title: course.title, note: price })), ...(next ? [{ id: "next", title: next, note: "Coming next" }] : [])];
  const [open, setOpen] = useState(tabs[0]?.id);
  return (
    <section id="courses" aria-labelledby="courses-title" className={`${css.night} scroll-mt-16 text-white ${BAND}`}>
      <div className={WRAP}>
        <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <Heading id="courses-title" className="max-w-[10.5em]">Weak in Science? Fix it for {price} a subject.</Heading>
          <Lead className="text-slate-300">Short animated lessons for NDA, CDS, CAPF and AFCAT, with a revision sheet and a quiz after each one. The first lesson is free, with no sign-in.</Lead>
        </div>
        <div role="tablist" aria-label="Science courses" className="mt-10 flex justify-between gap-3 border-t border-white/20 sm:grid lg:mt-16" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map((t) => (
            <button key={t.id} id={`course-tab-${t.id}`} role="tab" type="button" aria-selected={t.id === open} aria-controls={`course-${t.id}`} onClick={() => { setOpen(t.id); trackLearningEvent("landing_cta_click", { section: "courses", cta: `open_${t.id}` }); }}
              className={`relative cursor-pointer pb-3 pt-3.5 text-left transition-colors sm:pt-5 ${RING} ${t.id === open ? "" : "text-slate-300 hover:text-white"}`}>
              {t.id === open && <span aria-hidden className={`${css.rule} absolute inset-x-0 -top-px h-[3px]`} />}
              <span className="block text-[13.5px] font-semibold tracking-[-0.03em] min-[375px]:text-[16.5px] sm:text-2xl">{t.title}</span>
              <span className={`mt-0.5 block text-[12px] leading-tight min-[375px]:text-[13px] sm:text-lg ${t.id === open ? "text-brass-soft" : ""}`}>{t.note}</span>
            </button>
          ))}
        </div>
        {shown.map(({ trap, course }) => (
          <div key={course.sku} id={`course-${course.sku}`} role="tabpanel" aria-labelledby={`course-tab-${course.sku}`} hidden={open !== course.sku} className={css.arrive}><Trap trap={trap} course={course} base={base} /></div>
        ))}
        {next && (
          <div id="course-next" role="tabpanel" aria-labelledby="course-tab-next" hidden={open !== "next"} className={css.arrive}>
            <div className={FRAME}>
              <div className={PICTURE}><Picture sku="next-course" /></div>
              <div className="relative max-lg:-mt-6 max-lg:min-h-[17rem] lg:max-w-[27rem] lg:py-14">
                <p className="text-balance text-[1.6rem] font-[560] leading-[1.15] tracking-[-0.03em] sm:text-[2.1rem]">{next} is coming next.</p>
                <p className="mt-4 text-[17px] leading-relaxed text-slate-300 sm:text-xl sm:leading-relaxed">Same format: animated lessons, a revision sheet and a quiz after each one. The past questions are free to practise now.</p>
                <Link href={`/pyqs/cds/${next.toLowerCase()}`} onClick={() => trackLearningEvent("landing_cta_click", { section: "courses", cta: "next_practise" })} className={`${LINK} mt-4`}>Practise {next} questions</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
