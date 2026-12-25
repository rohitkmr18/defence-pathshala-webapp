"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { markAnswered } from "./landing/answered";
import ExamDoors from "./landing/ExamDoors";
import { LANDING_EXAMS } from "./landing/landingExam";
import { LINK, RING, SPLIT, WRAP } from "./landing/ui";
import css from "./landing/home.module.css";

/** CDS II 2025, General Knowledge, question 27, worded as in the paper. The official UPSC key says D. */
const OPTIONS = ["by a magnetic field", "by an electric field", "by both electric and magnetic field", "neither by electric field nor by magnetic field"];
const ANSWER = 3;
const ROSE = "var(--color-miss)";

/** Everything is placed from the beam: `x0` is the middle of the bench picture's own scale, `u` one of its units in pixels. */
interface Geometry { w: number; h: number; big: boolean; u: number; x0: number; y: number; fx: number; ends: { x: number; y: number }[] }
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** The render is 6.6 units wide and 3.9 tall, with the beam's line through its centre. */
const ART = { w: 6.6, h: 3.9, left: 3.2 };

/** The beam runs between the charged plates and the magnet's poles, then one dotted path leads to each answer. The answer is where it really goes. */
function Beam({ g, picked }: { g: Geometry; picked: number | null }) {
  const { w, h, big, y, fx, ends } = g;
  const path = (i: number) => {
    const { x, y: ey } = ends[i];
    return i === ANSWER ? `M${fx} ${y}H${x}` : `M${fx} ${y}C${fx + (x - fx) * 0.55} ${y},${fx + (x - fx) * 0.45} ${ey},${x} ${ey}`;
  };
  const dots = big ? "1.5 9" : "1 6";
  const ray = (d: string, moving = false) => [[big ? 26 : 18, 0.16], [big ? 11 : 8, 0.38], [big ? 4.5 : 3.4, 1]].map(([width, o], i) =>
    <path key={`${d}${i}`} d={d} pathLength={moving ? 1 : undefined} className={moving ? "dp-beam" : undefined} stroke={i === 2 ? "#fff0c2" : "#f0b93c"} strokeOpacity={o} strokeWidth={width} style={i === 0 ? { filter: "blur(6px)" } : i === 1 ? { filter: "blur(2px)" } : undefined} />);
  return (
    <svg aria-hidden viewBox={`0 0 ${w} ${h}`} className="pointer-events-none absolute inset-0 size-full" fill="none">
      {picked === null
        ? big ? ends.map((_, i) => <path key={i} d={path(i)} stroke="#f6e3ae" strokeOpacity=".5" strokeWidth="2" strokeDasharray={dots} strokeLinecap="round" />) : <text x={fx + Math.min((w - fx) * 0.56, 190)} y={y + 24} textAnchor="middle" fill="var(--color-brass-soft)" fontSize="70" fontWeight="600">?</text>
        : <>{picked !== ANSWER && <path d={path(picked)} stroke={ROSE} strokeWidth={big ? 2.6 : 2} strokeDasharray={dots} strokeLinecap="round" />}{ray(`M${fx} ${y}H${big ? ends[ANSWER].x : w}`, true)}</>}
      {ray(`M0 ${y}H${fx}`)}
      {picked === null && <><circle cx={fx} cy={y} r={big ? 16 : 11} fill="#f0b93c" fillOpacity=".35" style={{ filter: "blur(5px)" }} /><circle cx={fx} cy={y} r={big ? 5.5 : 4} fill="#fff0c2" /></>}
    </svg>
  );
}

/** The question is a Physics one, so the free Physics lesson is the natural next thing to offer. */
function FreeLesson({ href, className = "" }: { href: string; className?: string }) {
  return (
    <Link href={href} onClick={() => trackLearningEvent("landing_cta_click", { section: "first_question", cta: "free_lesson", course: "physics" })}
      className={`${css.pane} group flex min-h-[3.75rem] items-center gap-3.5 overflow-hidden rounded-2xl pr-4 transition-colors hover:bg-white/10 sm:gap-5 ${RING} ${className}`}>
      <span aria-hidden className="relative h-[3.75rem] w-[5.6rem] shrink-0 overflow-hidden sm:h-[5.25rem] sm:w-32">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static render */}
        <img src="/home/physics-small.webp" alt="" width={320} height={240} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto size-7 sm:size-9"><circle cx="12" cy="12" r="12" fill="#fff" /><path d="M9.6 7.6v8.8l7-4.4z" fill="var(--color-ink)" /></svg>
      </span>
      <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-tight tracking-[-0.015em] sm:text-xl">Free Physics lesson</span><span className="mt-0.5 block text-[15px] leading-tight text-slate-300 sm:text-[17px]">Lesson 1, no sign-in</span></span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** The first screen is the product: a real question to answer before anything is asked of the visitor. */
export default function FirstQuestion({ total, lessonHref }: { total: number | null; lessonHref: string | null }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [g, setG] = useState<Geometry | null>(null);
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null), question = useRef<HTMLParagraphElement>(null);
  const solved = picked !== null;
  useEffect(() => { trackLearningEvent("landing_view", { surface: "home" }); }, []);

  const measure = useCallback(() => {
    if (!root.current || !stage.current || !list.current || !question.current) return;
    const at = root.current.getBoundingClientRect();
    const w = at.width, big = w >= 1024, mid = w >= 640;
    const rows = [...list.current.children].map((r) => { const b = r.getBoundingClientRect(); return { x: b.left - at.left, y: b.top - at.top + b.height / 2 }; });
    const box = stage.current.getBoundingClientRect();
    const y = big ? rows[ANSWER].y : box.top - at.top + box.height * 0.47;
    // One unit of the picture in pixels: as large as the space beside the answers and under the question allows.
    const words = question.current.getBoundingClientRect().bottom - at.top;
    const u = big ? Math.min(96, (rows[0].x - 70) / 5.9, (y - words - 6) / 1.21) : mid ? 72 : Math.min(50, w / 8);
    const x0 = big ? rows[0].x - 3.9 * u : u * (mid ? 2.7 : 2.4);
    const step = mid ? 26 : 18;
    setG({ w, h: at.height, big, u, x0, y, fx: x0 + 2.35 * u, ends: big ? rows : [3, 2, 1, 0].map((n) => ({ x: w - (mid ? 60 : 44), y: y - n * step })) });
  }, []);
  useIsoLayoutEffect(() => {
    measure();
    if (!root.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(root.current);
    return () => ro.disconnect();
  }, [measure]);

  function answer(i: number) {
    setPicked(i);
    markAnswered();
    trackLearningEvent("landing_live_question", { exam: "cds", correct: i === ANSWER });
    // On a phone the reason replaces the unused answers, so bring the top of the question back into view.
    if (window.innerWidth < 1024 && root.current && root.current.getBoundingClientRect().top < 0) requestAnimationFrame(() => root.current?.scrollIntoView({ block: "start" }));
  }

  return (
    <section ref={root} id="opening" aria-label="Exam preparation" className={`${css.open} relative scroll-mt-16 overflow-hidden text-white`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- placed to the pixel so the drawn beam meets it */}
      <img src="/home/hero.webp" alt="" width={1320} height={780} fetchPriority="high" className={`${css.bench} pointer-events-none absolute max-w-none transition-opacity duration-500 ${g ? "" : "opacity-0"}`}
        style={g ? { width: ART.w * g.u, height: ART.h * g.u, left: g.x0 - ART.left * g.u, top: g.y - (ART.h * g.u) / 2 } : undefined} />
      {g && <Beam g={g} picked={picked} />}
      <div className={`${WRAP} relative flex flex-col pb-10 pt-2 sm:pb-14 sm:pt-6 lg:grid lg:min-h-[min(calc(100svh-5.5rem),54rem)] lg:grid-rows-[auto_1fr_auto] lg:pb-12 ${SPLIT}`}>
        <div className={`lg:col-span-2 ${solved ? "max-lg:sr-only" : ""}`}>
          <h1 className="max-w-[16em] text-[1.2rem] font-medium leading-[1.3] tracking-[-0.015em] text-slate-200 sm:max-w-none sm:text-[1.6rem]">UPSC asked this in CDS 2025. Would you get it right?</h1>
        </div>
        <p ref={question} id="first-question" className={`self-start font-[560] tracking-[-0.05em] lg:mt-9 lg:max-w-[5em] lg:text-[4.6rem] lg:leading-[0.96] xl:text-[5.2rem] ${solved ? "mt-2 text-[2.35rem] leading-[1.02] max-lg:max-w-[8.6em] sm:text-[3.4rem]" : "mt-2.5 text-[2.75rem] leading-[0.98] max-lg:max-w-[8.6em] min-[375px]:text-[3.1rem] sm:mt-5 sm:text-[4.6rem]"}`}>An X-ray can be deflected:</p>
        <div ref={stage} aria-hidden className={`lg:hidden ${solved ? "h-[9rem] sm:h-60" : "h-[7.9rem] sm:h-60"}`} />
        <div className="lg:col-start-2 lg:row-start-2 lg:mt-11">
        <div ref={list} role="group" aria-labelledby="first-question" className={`${css.slab} divide-y divide-white/10 overflow-hidden rounded-2xl sm:rounded-3xl`}>
          {OPTIONS.map((option, i) => {
            const right = solved && i === ANSWER, wrong = solved && i === picked && !right, spare = solved && !right && !wrong;
            return (
              <button key={option} type="button" disabled={solved} aria-pressed={picked === i} onClick={() => answer(i)}
                className={`flex min-h-[3.5rem] w-full items-center gap-4 px-5 py-2 text-left text-[17px] font-medium leading-tight tracking-[-0.01em] transition-colors enabled:cursor-pointer enabled:hover:bg-white/8 enabled:active:bg-white/12 sm:min-h-[4.6rem] sm:gap-6 sm:px-8 sm:text-[21px] lg:min-h-[clamp(4.6rem,11.4svh,6.6rem)] focus-visible:outline-2 focus-visible:-outline-offset-4 ${right ? "dp-brass text-ink" : wrong ? "bg-miss/15" : spare ? "text-slate-300 max-lg:hidden" : ""}`}>
                <span aria-hidden className={`w-4 shrink-0 font-semibold sm:w-5 sm:text-2xl ${right ? "" : wrong ? "text-miss" : "text-brass-soft"}`}>{"ABCD"[i]}</span>
                {option}
              </button>
            );
          })}
        </div>
        {/* One quiet way in for someone who would rather watch or practise than answer. */}
        {!solved && <div className="mt-3 sm:mt-5">
          {lessonHref && <FreeLesson href={lessonHref} />}
          <Link href="/dashboard/practice" onClick={() => trackLearningEvent("landing_cta_click", { section: "first_question", cta: "practise" })} className={`${LINK} mt-2 text-[17px] text-slate-200`}>Or practise past questions free</Link>
        </div>}
        </div>
        <div className="mt-3 sm:mt-5 lg:col-span-2">
          <p role="status" className={solved ? "sr-only" : "hidden"}>{solved ? (picked === ANSWER ? "Correct." : "Not this one. The answer is D.") : ""}</p>
          {solved ? (
            <div className={`grid gap-x-12 gap-y-6 lg:mt-24 ${SPLIT}`}>
              <p className="max-w-[23em] text-pretty text-[19px] leading-[1.4] tracking-[-0.012em] sm:text-2xl sm:leading-[1.4]"><strong className="font-[650]">{picked === ANSWER ? "Correct." : "It’s D."}</strong> {picked === ANSWER ? "X-rays carry no charge, so neither field can bend them. They go straight through." : "Fields bend charged particles, like electrons. X-rays carry no charge, so they go straight through."}</p>
              <div className="lg:col-start-2 lg:row-span-2"><ExamDoors section="first_question" id="hero-exams" ask={`${total ? `${(total - 1).toLocaleString("en-IN")} more` : "More"} real questions, free. Which exam is yours?`} /></div>
              {lessonHref && <FreeLesson href={lessonHref} className="lg:max-w-md" />}
            </div>
          ) : (
            <p className="max-w-[24rem] text-pretty text-[15px] leading-snug text-slate-300 sm:max-w-none sm:text-lg">Past questions, mocks and courses for {LANDING_EXAMS.map((e) => e.label).join(", ").replace(/, ([^,]*)$/, " and $1")}.</p>
          )}
        </div>
      </div>
    </section>
  );
}
