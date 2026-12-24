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
const BRASS = "var(--color-brass-soft)", ROSE = "var(--color-miss)", STEEL = "var(--color-steel)";

interface Geometry { w: number; h: number; big: boolean; k: number; y: number; px: number; mx: number; fx: number; ends: { x: number; y: number }[] }
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The beam meets charged plates and a magnet, then one dotted path runs to each answer. The answer is where it really goes. */
function Beam({ g, picked }: { g: Geometry; picked: number | null }) {
  const { w, h, big, k, y, px, mx, fx, ends } = g;
  const gap = 30 * k, plate = 118 * k, pole = 96 * k, tall = 44 * k;
  const path = (i: number) => {
    const { x, y: ey } = ends[i];
    return i === ANSWER ? `M${fx} ${y}H${x}` : `M${fx} ${y}C${fx + (x - fx) * 0.55} ${y},${fx + (x - fx) * 0.5} ${ey},${x} ${ey}`;
  };
  const dots = big ? "2 9" : "1.5 6";
  const letter = (i: number, fill: string) => <text key={`l${i}`} x={ends[i].x + 8} y={ends[i].y + 5} fill={fill} fontSize="15" fontWeight="600">{"ABCD"[i]}</text>;
  return (
    <svg aria-hidden viewBox={`0 0 ${w} ${h}`} className="pointer-events-none absolute inset-0 size-full" fill="none">
      {[-1, 1].map((s) => <rect key={s} x={px} y={s < 0 ? y - gap - 9 * k : y + gap} width={plate} height={9 * k} rx={2 * k} fill={STEEL} />)}
      {[0, 1, 2, 3].map((i) => {
        const x = px + (plate * (i + 0.5)) / 4;
        return <path key={i} d={`M${x - 5 * k} ${y - gap - 20 * k}h${10 * k}M${x} ${y - gap - 25 * k}v${10 * k}M${x - 5 * k} ${y + gap + 20 * k}h${10 * k}`} stroke="#fff" strokeWidth={2 * k + 0.3} />;
      })}
      {([["N", y - gap - tall, "var(--color-blue-600)", "#fff"], ["S", y + gap, "#fff", "var(--color-ink)"]] as const).map(([t, top, bg, fg]) => (
        <g key={t}><rect x={mx} y={top} width={pole} height={tall} rx={5 * k} fill={bg} /><text x={mx + pole / 2} y={top + tall / 2 + 7.5 * k} textAnchor="middle" fill={fg} fontSize={22 * k} fontWeight="600">{t}</text></g>
      ))}
      {picked === null
        ? <>{ends.map((_, i) => <path key={i} d={path(i)} stroke="#fff" strokeOpacity=".62" strokeWidth={big ? 2.5 : 1.8} strokeDasharray={dots} strokeLinecap="round" />)}{!big && ends.map((_, i) => letter(i, "#fff"))}</>
        : <>{picked !== ANSWER && <path d={path(picked)} stroke={ROSE} strokeWidth={big ? 2.5 : 2} strokeDasharray={dots} strokeLinecap="round" />}{!big && picked !== ANSWER && letter(picked, ROSE)}
          <path d={`M${fx} ${y}H${big ? ends[ANSWER].x : w}`} pathLength={1} className="dp-beam" stroke={BRASS} strokeWidth={big ? 5 : 3.5} /></>}
      <path d={`M0 ${y}H${fx}`} stroke={BRASS} strokeWidth={big ? 5 : 3.5} />
      {picked === null && <circle cx={fx} cy={y} r={big ? 8 : 5.5} fill={BRASS} />}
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
    const k = big || mid ? 1 : 0.62;
    const y = big ? rows[ANSWER].y : box.top - at.top + box.height * (solved ? 0.5 : 0.56);
    const px = big ? Math.max(40, rows[0].x - 598) : mid ? 64 : 38;
    const mx = px + 118 * k + (big || mid ? 62 : 26), fx = mx + 96 * k + (big || mid ? 26 : 14);
    const step = mid ? 26 : 18;
    setG({ w, h: at.height, big, k, y, px, mx, fx, ends: big ? rows : [3, 2, 1, 0].map((n) => ({ x: w - (mid ? 60 : 44), y: y - n * step })) });
  }, [solved]);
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
    <section ref={root} aria-label="Exam preparation" className="relative scroll-mt-16 bg-ink text-white">
      {g && <Beam g={g} picked={picked} />}
      <div className={`${WRAP} relative flex flex-col pb-10 pt-2 sm:pb-14 sm:pt-6 lg:grid lg:min-h-[min(calc(100svh-5.5rem),54rem)] lg:grid-rows-[auto_1fr_auto] lg:pb-12 ${SPLIT}`}>
        <div className={`lg:col-span-2 ${solved ? "max-lg:sr-only" : ""}`}>
          <p className="text-[15px] font-semibold text-white sm:text-lg">For {LANDING_EXAMS.map((e) => e.label).join(", ").replace(/, ([^,]*)$/, " and $1")}</p>
          <h1 className="mt-1 max-w-[19em] sm:max-w-none text-[1.31rem] font-semibold leading-[1.28] tracking-[-0.015em] text-brass-soft sm:text-[1.7rem]">{total ? `${total.toLocaleString("en-IN")} real UPSC questions.` : "Real UPSC questions."} Free. Start with this one.</h1>
        </div>
        <p id="first-question" className={`font-[680] tracking-[-0.038em] lg:mt-9 lg:max-w-[5em] lg:text-[5rem] lg:leading-[0.96] xl:text-[6.2rem] ${solved ? "mt-2 text-[2.35rem] leading-[1.02] max-lg:max-w-[8.6em] sm:text-[3.4rem]" : "mt-3 text-[2.75rem] leading-none max-lg:max-w-[8.6em] min-[375px]:text-[3.1rem] sm:mt-5 sm:text-[4.6rem]"}`}>An X-ray can be deflected:</p>
        <div ref={stage} aria-hidden className={`lg:hidden ${solved ? "h-[7.75rem] sm:h-48" : "h-[8.5rem] sm:h-52"}`} />
        <div ref={list} role="group" aria-labelledby="first-question" className="grid gap-2 sm:gap-3 lg:col-start-2 lg:row-start-2 lg:mt-11 lg:content-start">
          {OPTIONS.map((option, i) => {
            const right = solved && i === ANSWER, wrong = solved && i === picked && !right, spare = solved && !right && !wrong;
            return (
              <button key={option} type="button" disabled={solved} aria-pressed={picked === i} onClick={() => answer(i)}
                className={`flex min-h-[3.4rem] w-full items-center gap-3.5 rounded-xl px-3.5 py-2 text-left text-[17px] font-[550] leading-tight tracking-[-0.01em] transition-colors enabled:cursor-pointer sm:min-h-[4.6rem] sm:gap-5 sm:rounded-2xl sm:px-6 sm:text-[21px] lg:min-h-[clamp(4.6rem,11svh,6.3rem)] ${RING} ${right ? "bg-brass-soft text-ink" : wrong ? "shadow-[inset_0_0_0_2px_var(--color-miss)]" : spare ? "text-steel shadow-[inset_0_0_0_1px_var(--color-tile-dim)] max-lg:hidden" : "bg-tile hover:bg-tile-2"}`}>
                <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full text-[15px] font-bold sm:size-[2.6rem] sm:text-lg ${right ? "bg-ink text-white" : wrong ? "bg-miss text-ink" : spare ? "bg-tile-dim text-slate-300" : "bg-white text-ink"}`}>{"ABCD"[i]}</span>
                {option}
              </button>
            );
          })}
        </div>
        <div className={`mt-4 sm:mt-7 lg:col-span-2 lg:min-h-[9.4rem] ${solved ? "lg:mt-14" : "lg:mt-9"}`}>
          <p role="status" className={solved ? "sr-only" : "hidden"}>{solved ? (picked === ANSWER ? "Correct." : "Not this one. The answer is D.") : ""}</p>
          {solved ? (
            <div className={`grid gap-6 ${SPLIT}`}>
              <p className="max-w-[23em] text-pretty text-[19px] leading-[1.4] tracking-[-0.012em] sm:text-2xl sm:leading-[1.4]"><strong className="font-[680]">{picked === ANSWER ? "Correct." : "It’s D."}</strong> {picked === ANSWER ? "X-rays carry no charge, so neither field can bend them. They go straight through." : "Fields bend charged particles, like electrons. X-rays carry no charge, so they go straight through."}</p>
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
