"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "@/components/common/AppLink";
import type { HomeCourses } from "@/lib/learn/home";
import { trackLearningEvent } from "@/lib/learning-events";
import { ArrowRight, ClipboardCheck, FileText, PlayCircle } from "lucide-react";
import { Accent, BAND, Blueprint, BTN_BRASS, Eyebrow, Heading, Lead, LINK, RING, Window, WRAP } from "./ui";
import css from "./home.module.css";
import { CirculationScene, MotionGraphScene, RedoxScene } from "./TrapScenes";

/** One exam trap per course, the same questions the course trailers open with. */
const TRAPS: { sku: HomeCourses["list"][number]["sku"]; ask: string; options: string[]; answer: number; why: string; Scene: typeof RedoxScene }[] = [
  { sku: "physics", ask: "A car speeds up steadily from rest to 4 m/s in 3 s. How far does it go?", options: ["4 m", "6 m", "12 m"], answer: 1, why: "The area under a velocity–time graph is the displacement. Read the graph and skip the formula.", Scene: MotionGraphScene },
  { sku: "chemistry", ask: "Zn + Cu²⁺ → Zn²⁺ + Cu. Which one is the oxidising agent?", options: ["Zn", "Cu²⁺"], answer: 1, why: "Whatever gains electrons is the oxidising agent. Cu²⁺ gains two.", Scene: RedoxScene },
  { sku: "biology", ask: "True or false? Every artery carries oxygen-rich blood.", options: ["True", "False"], answer: 1, why: "Arteries carry blood away from the heart. The pulmonary artery carries oxygen-poor blood to the lungs.", Scene: CirculationScene },
];

/** A picture lit on navy that melts into the window: above the words on a phone, beside them on a desktop. */
function Picture({ sku, faded = false, children }: { sku: string; faded?: boolean; children?: ReactNode }) {
  return (
    <div className="relative h-52 overflow-hidden sm:absolute sm:inset-y-0 sm:right-0 sm:h-auto sm:w-[58%]">
      {/* eslint-disable-next-line @next/next/no-img-element -- small static renders */}
      <img src={`/home/${sku}.webp`} alt="" width={1200} height={900} loading="lazy" className={`${css.stage} absolute inset-0 size-full object-cover transition-opacity duration-500 ${faded ? "opacity-10" : ""}`} />
      {children}
    </div>
  );
}
const WORDS = "relative flex flex-col justify-center p-5 max-sm:pt-2 sm:min-h-[25rem] sm:w-[52%] sm:p-8 sm:pr-0";
const ASK = "text-pretty text-xl font-black leading-snug tracking-tight sm:text-[1.65rem] sm:leading-[1.2]";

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
    <>
      {/* The scene sets the question; the diagram that settles it takes its place once answered. */}
      <Picture sku={trap.sku} faded={solved}>
        <div className={`absolute inset-0 px-6 py-5 transition-opacity duration-500 sm:py-16 sm:pl-14 ${solved ? "" : "opacity-0"}`}><trap.Scene solved={solved} /></div>
      </Picture>
      <div className={WORDS}>
        <p id={`trap-${trap.sku}`} className={ASK}>{trap.ask}</p>
        {/* The reason takes the place of the choices, so the panel keeps its height. */}
        <div className="mt-5 min-h-[6.5rem]">
          {solved ? (
            <p ref={reason} tabIndex={-1} className="text-[15px] leading-relaxed text-slate-200 outline-none sm:text-base sm:leading-relaxed"><strong className="text-brass-soft">{right ? `Correct, ${trap.options[trap.answer]}.` : `It’s ${trap.options[trap.answer]}, not ${trap.options[picked]}.`}</strong> {trap.why}</p>
          ) : (
            <div role="group" aria-labelledby={`trap-${trap.sku}`} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${trap.options.length}, minmax(0, 1fr))` }}>
              {trap.options.map((option, i) => (
                <button key={option} type="button" onClick={() => { setPicked(i); trackLearningEvent("landing_course_trap", { course: trap.sku, correct: i === trap.answer }); }}
                  className={`${css.pane} min-h-12 cursor-pointer rounded-xl font-bold backdrop-blur-sm transition-colors hover:bg-white/12 ${RING}`}>{option}</button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col items-start gap-1">
          <Link href={`${page}#free-lesson`} onClick={() => track("free_lesson")} className={`${BTN_BRASS} max-sm:w-full`}>Start lesson 1 free<ArrowRight aria-hidden className="size-4" /></Link>
          <Link href={page} onClick={() => track("view_course")} className={`${LINK} max-sm:mx-auto`}>See the {course.title} course</Link>
        </div>
      </div>
    </>
  );
}

/** Three courses and the next one, all named and priced at once. The chosen one opens on a question it settles. */
export default function CoursesShowcase({ base, price, next, list, combo }: HomeCourses) {
  const shown = TRAPS.flatMap((trap) => { const course = list.find((c) => c.sku === trap.sku); return course ? [{ trap, course }] : []; });
  const tabs = [...shown.map(({ course }) => ({ id: course.sku as string, title: course.title, note: price })), ...(next ? [{ id: "next", title: next, note: "Coming next" }] : [])];
  const [open, setOpen] = useState(tabs[0]?.id);
  const course = list.find((c) => c.sku === open);
  const parts = [
    { Icon: PlayCircle, name: "Animated lessons", short: course ? `${course.videos} videos` : "Videos", note: course ? `${course.videos} short videos, ${course.minutes} minutes in total.` : "See the concept moving, then keep it." },
    { Icon: FileText, name: "Revision sheets", short: course ? `${course.readings} sheets` : "Sheets", note: course ? `${course.readings} sheets to read before you practise.` : "One to read after each lesson." },
    { Icon: ClipboardCheck, name: "Lesson quizzes", short: course ? `${course.mcqs} MCQs` : "Quizzes", note: course ? `${course.mcqs} MCQs to check what stayed with you.` : "Check what stayed with you." },
  ];
  return (
    <section id="courses" aria-labelledby="courses-title" className={`relative scroll-mt-14 sm:scroll-mt-16 overflow-hidden bg-ink text-white ${BAND}`}>
      <Blueprint />
      <div className={`${WRAP} relative`}>
        <Eyebrow dark>{shown.map(({ course }) => course.title).join(" · ")}</Eyebrow>
        <Heading id="courses-title" className="max-w-3xl">Weak in Science? <Accent dark>Fix it for {price} a subject.</Accent></Heading>
        <Lead className="text-slate-300">Short animated lessons for NDA, CDS, CAPF and AFCAT, with a revision sheet and a quiz after each one. The first lesson is free, with no sign-in.</Lead>
        <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_17rem]">
          <Window title="Try one">
            <div role="tablist" aria-label="Science courses" className="grid gap-1 border-b border-white/10 p-1.5 sm:p-2" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
              {tabs.map((t) => (
                <button key={t.id} id={`course-tab-${t.id}`} role="tab" type="button" aria-selected={t.id === open} aria-controls={`course-${t.id}`} onClick={() => { setOpen(t.id); trackLearningEvent("landing_cta_click", { section: "courses", cta: `open_${t.id}` }); }}
                  className={`min-h-12 cursor-pointer rounded-xl px-1 py-2 text-center transition-colors ${RING} ${t.id === open ? "bg-white text-ink" : "text-slate-200 hover:bg-white/5"}`}>
                  <span className="block text-[12.5px] font-bold leading-tight min-[375px]:text-sm sm:text-base">{t.title}</span>
                  <span className={`mt-0.5 block text-[11px] font-semibold leading-tight sm:text-xs ${t.id === open ? "text-slate-600" : "text-brass-soft"}`}>{t.note}</span>
                </button>
              ))}
            </div>
            {shown.map(({ trap, course }) => (
              <div key={course.sku} id={`course-${course.sku}`} role="tabpanel" aria-labelledby={`course-tab-${course.sku}`} hidden={open !== course.sku} className={`relative flex-1 ${css.arrive}`}><Trap trap={trap} course={course} base={base} /></div>
            ))}
            {next && (
              <div id="course-next" role="tabpanel" aria-labelledby="course-tab-next" hidden={open !== "next"} className={`relative flex-1 ${css.arrive}`}>
                <Picture sku="next-course" />
                <div className={WORDS}>
                  <p className={ASK}>{next} is coming next.</p>
                  <p className="mt-3 leading-relaxed text-slate-300">Same format: animated lessons, a revision sheet and a quiz after each one. The past questions are free to practise now.</p>
                  <Link href={`/pyqs/cds/${next.toLowerCase()}`} onClick={() => trackLearningEvent("landing_cta_click", { section: "courses", cta: "next_practise" })} className={`${LINK} mt-3 self-start text-brass-soft`}>Practise {next} questions</Link>
                </div>
              </div>
            )}
          </Window>
          <div className="grid gap-2.5 max-lg:mt-1 max-lg:grid-cols-3 sm:gap-3">
            {parts.map(({ Icon, name, short, note }) => (
              <div key={name} className={`${css.pane} rounded-2xl p-3 max-sm:text-center sm:p-5`}>
                <Icon aria-hidden className="size-5 text-brass-soft max-sm:mx-auto" />
                <p className="mt-2 text-sm font-bold sm:mt-3 sm:text-base"><span className="sm:hidden">{short}</span><span className="max-sm:hidden">{name}</span></p><p className="mt-1 text-sm leading-relaxed text-slate-300 max-sm:hidden">{note}</p>
              </div>
            ))}
            <Link href={`${base}/learn/courses#combo`} onClick={() => trackLearningEvent("landing_cta_click", { section: "courses", cta: "combo" })} className={`${BTN_BRASS} max-lg:col-span-3`}>All three for {combo.price}<ArrowRight aria-hidden className="size-4" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
