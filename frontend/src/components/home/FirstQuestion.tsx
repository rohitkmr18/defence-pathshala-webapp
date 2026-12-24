"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { trackLearningEvent } from "@/lib/learning-events";
import { markAnswered } from "./landing/answered";
import ExamDoors from "./landing/ExamDoors";
import { LANDING_EXAMS } from "./landing/landingExam";
import { RING, SPLIT, WRAP } from "./landing/ui";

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
  const letter = (i: number, fill: string) => <text key={`l${i}`} x={ends[i].x + 8} y={ends[i].y + 5} fill={fill} fontSize="15" fontWeight="600">{"ABCD"[i]}</text>;
  const ray = (d: string, moving = false) => [[big ? 26 : 18, 0.16], [big ? 11 : 8, 0.38], [big ? 4.5 : 3.4, 1]].map(([width, o], i) =>
    <path key={`${d}${i}`} d={d} pathLength={moving ? 1 : undefined} className={moving ? "dp-beam" : undefined} stroke={i === 2 ? "#fff0c2" : "#f0b93c"} strokeOpacity={o} strokeWidth={width} style={i === 0 ? { filter: "blur(6px)" } : i === 1 ? { filter: "blur(2px)" } : undefined} />);
  return (
    <svg aria-hidden viewBox={`0 0 ${w} ${h}`} className="pointer-events-none absolute inset-0 size-full" fill="none">
      {picked === null
        ? <>{ends.map((_, i) => <path key={i} d={path(i)} stroke="#f6e3ae" strokeOpacity=".8" strokeWidth={big ? 2.4 : 1.8} strokeDasharray={dots} strokeLinecap="round" />)}{!big && ends.map((_, i) => letter(i, "#fff"))}</>
        : <>{picked !== ANSWER && <path d={path(picked)} stroke={ROSE} strokeWidth={big ? 2.6 : 2} strokeDasharray={dots} strokeLinecap="round" />}{!big && picked !== ANSWER && letter(picked, ROSE)}{ray(`M${fx} ${y}H${big ? ends[ANSWER].x : w}`, true)}</>}
      {ray(`M0 ${y}H${fx}`)}
      {picked === null && <><circle cx={fx} cy={y} r={big ? 16 : 11} fill="#f0b93c" fillOpacity=".35" style={{ filter: "blur(5px)" }} /><circle cx={fx} cy={y} r={big ? 5.5 : 4} fill="#fff0c2" /></>}
    </svg>
  );
}

/** The first screen is the product: a real question to answer before anything is asked of the visitor. */
export default function FirstQuestion({ total }: { total: number | null }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [g, setG] = useState<Geometry | null>(null);
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  const solved = picked !== null;
  useEffect(() => { trackLearningEvent("landing_view", { surface: "home" }); }, []);

  const measure = useCallback(() => {
    if (!root.current || !stage.current || !list.current) return;
    const at = root.current.getBoundingClientRect();
    const w = at.width, big = w >= 1024, mid = w >= 640;
    const rows = [...list.current.children].map((r) => { const b = r.getBoundingClientRect(); return { x: b.left - at.left, y: b.top - at.top + b.height / 2 }; });
    const box = stage.current.getBoundingClientRect();
    const y = big ? rows[ANSWER].y : box.top - at.top + box.height * 0.47;
    // One unit of the picture in pixels: as large as the space beside or above the answers allows.
    const u = big ? Math.min(96, (rows[0].x - 70) / 5.9, window.innerHeight * 0.107) : mid ? 72 : Math.min(50, w / 8);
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
    <section ref={root} aria-label="Exam preparation" className="dp-studio relative scroll-mt-16 overflow-hidden text-white">
      {/* eslint-disable-next-line @next/next/no-img-element -- placed to the pixel so the drawn beam meets it */}
      <img src="/home/hero.webp" alt="" width={1320} height={780} fetchPriority="high" className={`pointer-events-none absolute max-w-none transition-opacity duration-500 ${g ? "" : "opacity-0"}`}
        style={g ? { width: ART.w * g.u, height: ART.h * g.u, left: g.x0 - ART.left * g.u, top: g.y - (ART.h * g.u) / 2, maskImage: solved && g.big ? "linear-gradient(#000 83%, transparent 85%)" : undefined } : undefined} />
      {g && <Beam g={g} picked={picked} />}
      <div className={`${WRAP} relative flex flex-col pb-10 pt-2 sm:pb-14 sm:pt-6 lg:grid lg:min-h-[min(calc(100svh-5.5rem),54rem)] lg:grid-rows-[auto_1fr_auto] lg:pb-12 ${SPLIT}`}>
        <div className={`lg:col-span-2 ${solved ? "max-lg:sr-only" : ""}`}>
          <p className="text-[15px] font-semibold text-white sm:text-lg">For {LANDING_EXAMS.map((e) => e.label).join(", ").replace(/, ([^,]*)$/, " and $1")}</p>
          <h1 className="mt-1 max-w-[19em] sm:max-w-none text-[1.31rem] font-semibold leading-[1.28] tracking-[-0.015em] text-brass-soft sm:text-[1.7rem]">{total ? `${total.toLocaleString("en-IN")} real UPSC questions.` : "Real UPSC questions."} Free. Start with this one.</h1>
        </div>
        <p id="first-question" className={`font-semibold tracking-[-0.045em] lg:mt-9 lg:max-w-[5em] lg:text-[5rem] lg:leading-[0.96] xl:text-[5.7rem] ${solved ? "mt-2 text-[2.35rem] leading-[1.02] max-lg:max-w-[8.6em] sm:text-[3.4rem]" : "mt-3 text-[2.75rem] leading-none max-lg:max-w-[8.6em] min-[375px]:text-[3.1rem] sm:mt-5 sm:text-[4.6rem]"}`}>An X-ray can be deflected:</p>
        <div ref={stage} aria-hidden className={`lg:hidden ${solved ? "h-[9rem] sm:h-60" : "h-[9.25rem] sm:h-60"}`} />
        <div ref={list} role="group" aria-labelledby="first-question" className="grid gap-2 sm:gap-3 lg:col-start-2 lg:row-start-2 lg:mt-11 lg:content-start">
          {OPTIONS.map((option, i) => {
            const right = solved && i === ANSWER, wrong = solved && i === picked && !right, spare = solved && !right && !wrong;
            return (
              <button key={option} type="button" disabled={solved} aria-pressed={picked === i} onClick={() => answer(i)}
                className={`flex min-h-[3.4rem] w-full items-center gap-3.5 rounded-xl px-3.5 py-2 text-left text-[17px] font-[550] leading-tight tracking-[-0.01em] transition-colors enabled:cursor-pointer sm:min-h-[4.6rem] sm:gap-5 sm:rounded-2xl sm:px-6 sm:text-[21px] lg:min-h-[clamp(4.6rem,11svh,6.3rem)] ${RING} ${right ? "dp-brass text-ink" : wrong ? "shadow-[inset_0_0_0_2px_var(--color-miss)]" : spare ? "text-steel shadow-[inset_0_0_0_1px_var(--color-tile-dim)] max-lg:hidden" : "dp-tile"}`}>
                <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full text-[15px] font-bold sm:size-[2.6rem] sm:text-lg ${right ? "bg-ink text-white" : wrong ? "bg-miss text-ink" : spare ? "bg-tile-dim text-slate-300" : "text-brass-soft shadow-[inset_0_0_0_1.5px_var(--color-brass-soft)]"}`}>{"ABCD"[i]}</span>
                {option}
              </button>
            );
          })}
        </div>
        <div className={`mt-4 sm:mt-7 lg:col-span-2 lg:min-h-[9.4rem] ${solved ? "lg:mt-14" : "lg:mt-9"}`}>
          <p role="status" className={solved ? "sr-only" : "hidden"}>{solved ? (picked === ANSWER ? "Correct." : "Not this one. The answer is D.") : ""}</p>
          {solved ? (
            <div className={`grid gap-6 ${SPLIT}`}>
              <p className="max-w-[23em] text-pretty text-[19px] leading-[1.4] tracking-[-0.012em] sm:text-2xl sm:leading-[1.4] lg:mt-10"><strong className="font-[680]">{picked === ANSWER ? "Correct." : "It’s D."}</strong> {picked === ANSWER ? "X-rays carry no charge, so neither field can bend them. They go straight through." : "Fields bend charged particles, like electrons. X-rays carry no charge, so they go straight through."}</p>
              <ExamDoors section="first_question" id="hero-exams" ask="Which exam is yours? Keep going, free." />
            </div>
          ) : (
            <p className="flex flex-wrap justify-between gap-x-10 gap-y-0.5 text-[15px] text-slate-300 sm:text-[17px] lg:pt-20"><span>CDS II 2025, General Knowledge, question 27.</span><strong className="font-semibold text-white">Built by CAPF AC AIR 163, IIT Kanpur.</strong></p>
          )}
        </div>
      </div>
    </section>
  );
}
