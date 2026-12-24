"use client";

import { trackLearningEvent } from "@/lib/learning-events";
import { LANDING_EXAMS, examLabel } from "./landingExam";
import { setMeritName, useMeritName } from "./meritName";

const ROW = "relative grid grid-cols-[minmax(0,1.25fr)_minmax(0,0.8fr)_minmax(0,1.5fr)] items-center gap-x-2 px-5 sm:px-8";
const CELL = "font-display text-[1.18rem] leading-none min-[360px]:text-[1.45rem] sm:text-[2rem] lg:text-[1.4rem] xl:text-[2.1rem]";

/** The merit list doubles as the exam picker: the chosen exam's line is the one the visitor can sign. */
export default function MeritBoard({ exam, onExam }: { exam: string; onExam: (slug: string) => void }) {
  const name = useMeritName();
  return (
    <fieldset className="-mx-5 min-w-0 bg-khaki text-coal sm:mx-0 sm:rounded-[4px] lg:flex lg:flex-col">
      <legend className="sr-only">Choose your exam</legend>
      <div aria-hidden className={`${ROW} pb-3 pt-5 text-sm font-semibold`}><span>Exam</span><span>Rank</span><span>Name</span></div>
      <p className={`${ROW} min-h-16 lg:flex-1`}>
        <span aria-hidden className="absolute inset-x-5 top-0 h-0.5 bg-coal sm:inset-x-8" />
        <span className={CELL}>CAPF AC</span><span className={CELL}>163</span><span className={`${CELL} whitespace-nowrap`}>DP’s founder</span>
      </p>
      {LANDING_EXAMS.map((item) => {
        const active = item.slug === exam;
        const label = examLabel(item.slug);
        return (
          <div key={item.slug} className={`${ROW} transition-colors ${active ? "min-h-20 bg-ivory lg:flex-[1.35]" : "min-h-16 border-t border-coal/25 hover:bg-coal/[0.06] lg:flex-1"}`}>
            {/* An inactive line is one large button; the active line leaves room for the name field. */}
            <button type="button" aria-label={label} aria-pressed={active}
              onClick={() => { onExam(item.slug); trackLearningEvent("landing_exam_selection", { exam: item.slug }); }}
              className={`${CELL} min-h-11 cursor-pointer whitespace-nowrap text-left ${active ? "" : "[--focus-ring:transparent] after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-coal"}`}>{label}</button>
            <span aria-hidden className={`${CELL} ${active ? "" : "text-coal/65"}`}>Next</span>
            {active
              ? <input value={name} onChange={(e) => setMeritName(e.target.value)} maxLength={24} autoComplete="off" spellCheck={false} aria-label="Write your name on the merit list" placeholder="Your name"
                  className={`${CELL} min-h-12 w-full min-w-0 border-b border-dashed border-coal/50 bg-transparent pb-0.5 text-coal caret-coal placeholder:text-coal/65 focus:border-solid focus:border-coal [--focus-ring:var(--color-coal)]`} />
              : <span aria-hidden className={`${CELL} truncate py-1 text-coal/65`}>{name || "Your name"}</span>}
          </div>
        );
      })}
    </fieldset>
  );
}
