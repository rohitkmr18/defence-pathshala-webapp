"use client";

import { useEffect, useState } from "react";
import Link from "@/components/common/AppLink";
import { ArrowRight, BookmarkX, Check, Crosshair, GraduationCap, LayoutDashboard, Newspaper, NotebookPen, X } from "lucide-react";
import DPLogo from "@/components/common/DPLogo";
import { FOUNDER } from "@/lib/brand";
import { trackLearningEvent } from "@/lib/learning-events";
import type { TopicShift } from "@/lib/topic-shift";
import { markAnswered } from "./landing/answered";
import ExamDoors from "./landing/ExamDoors";
import { LANDING_EXAMS } from "./landing/landingExam";
import { FreeMockCard, FreeMockChip, LessonCard, ShiftCard, ShiftRow } from "./landing/Floats";
import ProtectedPortrait from "./landing/ProtectedPortrait";
import Tilt from "./landing/Tilt";
import { BTN_BRASS, BTN_EDGE, MONO, RING } from "./landing/ui";
import css from "./landing/home.module.css";

/** CDS II 2025, General Knowledge, question 27, worded as in the paper. The official UPSC key says D. */
const OPTIONS = ["by a magnetic field", "by an electric field", "by both electric and magnetic field", "neither by electric field nor by magnetic field"];
const ANSWER = 3;

/** Two buttons share one row, also on the narrowest phone. */
const BUTTON = "!px-2 text-[13.5px] min-[375px]:text-[15px] sm:!px-4 sm:text-base";

/** The bench picture's own pixels: the beam runs along y 390 and leaves the magnet at x 1110. One dotted path leads to each answer. */
const BEAM = 390, EXIT = 1110, END = 1760;
const endY = (i: number) => BEAM - (ANSWER - i) * 84;
const path = (i: number) => (i === ANSWER ? `M${EXIT} ${BEAM}H${END}` : `M${EXIT} ${BEAM}C${EXIT + 330} ${BEAM},${EXIT + 330} ${endY(i)},${END} ${endY(i)}`);

function Bench({ picked }: { picked: number | null }) {
  const ray = (d: string, moving = false) => [[40, 0.16], [19, 0.38], [8, 1]].map(([width, o], i) =>
    <path key={`${d}${i}`} d={d} pathLength={moving ? 1 : undefined} className={moving ? "dp-beam" : undefined} stroke={i === 2 ? "#fff0c2" : "#f0b93c"} strokeOpacity={o} strokeWidth={width} />);
  return (
    <svg aria-hidden viewBox="130 112 1740 580" className="block h-auto w-full" fill="none">
      <image href="/home/hero.webp" width={1320} height={780} className={css.bench} />
      {OPTIONS.map((_, i) => (picked === null || i === picked) && <path key={i} d={path(i)} stroke={picked === null ? "#f6e3ae" : "var(--color-miss)"} strokeOpacity={picked === null ? 0.65 : 1} strokeWidth="6" strokeDasharray="1 19" strokeLinecap="round" />)}
      {ray(`M130 ${BEAM}H${EXIT}`)}
      {picked !== null && ray(`M${EXIT} ${BEAM}H${END}`, true)}
      {OPTIONS.map((o, i) => <text key={o} x={END + 32} y={endY(i) + 22} fontSize="64" fontWeight="800" fill={picked === null || i === ANSWER ? "var(--color-brass-soft)" : i === picked ? "var(--color-miss)" : "rgb(255 255 255 / 0.3)"}>{"ABCD"[i]}</text>)}
    </svg>
  );
}

/** The app's own side bar, in the app's own order, so the first screen already looks like the inside. */
const RAIL = [LayoutDashboard, Crosshair, GraduationCap, NotebookPen, Newspaper, BookmarkX];

/** The first screen is the product: the app open on a real question, with what it gives back floating around it. */
export default function FirstQuestion({ total, lessonHref, shift }: { total: number | null; lessonHref: string | null; shift: TopicShift | null }) {
  const [picked, setPicked] = useState<number | null>(null);
  const solved = picked !== null;
  useEffect(() => { trackLearningEvent("landing_view", { surface: "home" }); }, []);

  function answer(i: number) {
    setPicked(i);
    markAnswered();
    trackLearningEvent("landing_live_question", { exam: "cds", correct: i === ANSWER });
  }

  return (
    <section id="opening" aria-label="Exam preparation" className="relative isolate scroll-mt-14 sm:scroll-mt-16 overflow-hidden bg-night text-white">
      <div aria-hidden className={`${css.night} absolute inset-0 -z-10`} />
      <div aria-hidden className={`${css.stars} absolute inset-0 -z-10`} />
      <div aria-hidden className="absolute bottom-0 left-1/2 -z-10 h-10 max-lg:hidden w-[460vw] -translate-x-1/2 sm:h-16 sm:w-[330vw]"><div className={`${css.horizon} absolute left-0 top-0 aspect-square w-full rounded-full`} /></div>

      <div className="mx-auto grid w-full max-w-[79rem] grid-cols-[minmax(0,1fr)] gap-9 px-4 pb-16 pt-20 sm:px-6 sm:pb-20 sm:pt-32 lg:min-h-[min(100svh,56.5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.16fr)] lg:items-center lg:gap-14 lg:pb-14 lg:pt-36">
        <div className="max-lg:text-center">
          <p className={`${MONO} ${css.enter} text-[11px] tracking-[0.24em] text-brass-soft`}>{LANDING_EXAMS.map((e) => e.label).join(" · ")}</p>
          <h1 className={`${css.enter} mt-3 text-balance text-[2.15rem] font-black leading-[1.04] tracking-[-0.035em] min-[375px]:text-[2.4rem] sm:mt-5 sm:text-6xl lg:text-[4.2rem] lg:leading-[1.01]`} style={{ animationDelay: "60ms" }}>
            Your exam repeats itself. <span className={css.metal}>Be ready when it does.</span>
          </h1>
          <p className={`${css.enter} mx-auto mt-4 max-w-lg text-pretty text-[15px] leading-relaxed text-slate-300 sm:mt-6 sm:text-lg lg:mx-0`} style={{ animationDelay: "120ms" }}>
            CDS, NDA and CAPF AC previous year question papers, tagged by topic. Mock tests for all three and AFCAT. See what repeats and what to fix next.
          </p>
          <div className={`${css.enter} mx-auto mt-5 grid max-w-md grid-cols-2 gap-2.5 sm:mt-8 lg:mx-0`} style={{ animationDelay: "180ms" }}>
            <Link href="/dashboard/practice" onClick={() => trackLearningEvent("landing_cta_click", { section: "first_question", cta: "practise" })} className={`${BTN_BRASS} ${BUTTON}`}>Start PYQs free<ArrowRight aria-hidden className="size-4 max-sm:hidden" /></Link>
            <Link href="/mock-tests" onClick={() => trackLearningEvent("landing_cta_click", { section: "first_question", cta: "free_mock" })} className={`${BTN_EDGE} ${BUTTON}`}>Take a free mock</Link>
          </div>
          <Link href="/about" className={`${css.enter} mx-auto mt-5 inline-flex max-w-md items-center gap-3 rounded-full border border-white/12 bg-white/5 p-1.5 pr-5 text-left transition-colors hover:border-brass/60 sm:mt-8 lg:mx-0 ${RING}`} style={{ animationDelay: "240ms" }}>
            <ProtectedPortrait src="/images/rohit-kumar-pill.webp" position="center" className="size-11 shrink-0 rounded-full ring-2 ring-brass/70" />
            <span className="text-xs leading-snug text-slate-300 sm:text-[13px]">
              <span className="block text-sm font-bold text-white">Built by {FOUNDER.shortName}</span>
              CAPF AC AIR 163 · IIT Kanpur · CDS ×4
            </span>
          </Link>
          {shift && !solved && <div className={`${css.enter} mt-6 lg:hidden`} style={{ animationDelay: "300ms" }}><ShiftRow shift={shift} className="mx-auto max-w-[34rem]" /></div>}
        </div>

        <Tilt rest={[4, -9]} reach={5} className={`${css.enter} mx-auto w-full max-w-[42rem] max-lg:max-w-[34rem]`}>
          <div className={`${css.slab} flex overflow-hidden rounded-[1.4rem]`}>
            <span className={css.sheen} />
            <div aria-hidden className="hidden w-14 shrink-0 flex-col items-center gap-2 border-r border-white/10 bg-ink/70 py-4 sm:flex">
              <DPLogo lit className="mb-3 h-7 w-auto" />
              {RAIL.map((Icon, i) => <span key={i} className={`grid size-9 place-items-center rounded-xl ${i === 1 ? "bg-white/12 text-brass-soft shadow-[inset_2px_0_0_var(--color-brass-soft)]" : "text-slate-400"}`}><Icon className="size-[18px]" /></span>)}
            </div>
            <div className="min-w-0 flex-1 p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className={`${MONO} text-[10px] tracking-[0.16em] text-brass-soft sm:text-[11px]`}>CDS II 2025 · Question 27</p>
              </div>
              <p id="first-question" className="mt-2 text-xl font-black leading-tight tracking-tight sm:text-[1.7rem]">An X-ray can be deflected:</p>
              <div className="-mx-4 my-2 sm:-mx-6 sm:my-3"><Bench picked={picked} /></div>
              <div role="group" aria-labelledby="first-question" className="grid gap-2 sm:grid-cols-2">
                {OPTIONS.map((option, i) => {
                  const right = solved && i === ANSWER, wrong = solved && i === picked && !right, spare = solved && !right && !wrong;
                  return (
                    <button key={option} type="button" disabled={solved} aria-pressed={picked === i} onClick={() => answer(i)}
                      className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[14.5px] font-semibold leading-tight transition-colors enabled:cursor-pointer sm:min-h-14 ${RING} ${right ? "bg-brass-soft text-ink" : wrong ? "bg-rose-500/15 text-rose-100 ring-1 ring-rose-400/40" : spare ? "hidden" : `${css.pane} enabled:hover:bg-white/12`}`}>
                      <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-md font-mono text-xs font-bold ${right ? "bg-ink text-brass-soft" : wrong ? "bg-rose-400/25 text-rose-100" : "bg-white/10 text-brass-soft"}`}>{right ? <Check className="size-4" /> : wrong ? <X className="size-4" /> : "ABCD"[i]}</span>
                      {option}
                    </button>
                  );
                })}
              </div>
              <p role="status" className={solved ? "sr-only" : "hidden"}>{solved ? (picked === ANSWER ? "Correct." : "Not this one. The answer is D.") : ""}</p>
              {solved && (
                <div className={css.arrive}>
                  <p className={`${css.gold} mt-3 rounded-xl p-3.5 text-[15px] leading-relaxed text-slate-200`}><strong className="text-white">{picked === ANSWER ? "Correct." : "It’s D."}</strong> {picked === ANSWER ? "X-rays carry no charge, so neither field can bend them. They go straight through." : "Fields bend charged particles, like electrons. X-rays carry no charge, so they go straight through."}</p>
                  <div className="mt-5"><ExamDoors section="first_question" id="hero-exams" ask={`${total ? `${(total - 1).toLocaleString("en-IN")} more` : "More"} real questions, free. Which exam is yours?`} /></div>
                </div>
              )}
              <div aria-hidden className="h-6 sm:h-9" />
            </div>
          </div>
          {shift && !solved && <div className={`${css.enter} absolute -right-9 -top-[7.5rem] w-[17.4rem] max-lg:hidden`} style={{ transform: "translateZ(90px)", animationDelay: "0.35s" }}><div className={css.drift}><ShiftCard shift={shift} /></div></div>}
          {!solved && <div className={`${css.enter} absolute -bottom-[5.7rem] -left-16 w-[21rem] max-lg:hidden`} style={{ transform: "translateZ(120px)", animationDelay: "0.5s" }}><div className={css.drift} style={{ animationDelay: "-2.6s" }}><FreeMockCard /></div></div>}
          {!solved && <div className={`${css.enter} absolute -top-8 right-3 lg:hidden`} style={{ animationDelay: "0.35s" }}><FreeMockChip className={css.drift} /></div>}
          {lessonHref && !solved && <div className={`${css.enter} absolute -bottom-9 max-lg:inset-x-6 lg:-right-7 lg:w-[18rem]`} style={{ transform: "translateZ(70px)", animationDelay: "0.65s" }}><div className={css.drift} style={{ animationDelay: "-4.4s" }}><LessonCard href={lessonHref} /></div></div>}
        </Tilt>
      </div>
      <nav aria-label="Jump to" className="relative flex gap-2 overflow-x-auto px-4 pb-5 [scrollbar-width:none] sm:justify-center lg:hidden">
        {[["#pyqs", "PYQs"], ...(lessonHref ? [["#courses", "Courses"]] : []), ["#mocks", "Mocks"], ["#daily", "News"], ["#pricing", "Prices"]].map(([href, label]) => <a key={href} href={href} className={`${css.pane} inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-3 text-[13px] font-bold sm:flex-none sm:px-6 sm:text-sm ${RING}`}>{label}</a>)}
      </nav>
      <div aria-hidden className={`${css.edge} absolute inset-x-0 bottom-0 h-px`} />
    </section>
  );
}
