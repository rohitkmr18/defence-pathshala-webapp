import { Check, FileText, ListChecks, Play } from "lucide-react";
import type { CatalogueCourse } from "@/lib/learn/catalogue";

const BG: Record<string, string> = {
  physics: "radial-gradient(120% 90% at 85% 10%, #285ff2 0%, #16294a 48%, #0a1628 100%)",
  biology: "radial-gradient(120% 90% at 85% 10%, #0f766e 0%, #103a3a 48%, #0a1628 100%)",
};

/**
 * Course artwork that shows what a learner gets: a lesson video, its revision sheet and a
 * scored quiz, over a restrained subject motif. Drawn in code, so it loads instantly and
 * never needs a stock photo. Inline styles keep the background visible on every browser.
 */
export default function CourseArt({ course, className = "", showLoop = true }: { course: CatalogueCourse; className?: string; showLoop?: boolean }) {
  const physics = course.sku === "physics";
  const first = course.modules[0];
  return (
    <div aria-hidden className={`isolate overflow-hidden ${className || "relative"}`} style={{ background: BG[course.sku] ?? BG.physics }}>
      <div className="dp-blueprint absolute inset-0" />
      <svg viewBox="0 0 400 225" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        {physics ? (
          <g fill="none" strokeLinecap="round">
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M-10 ${170 - i * 14} C 60 ${110 - i * 14}, 110 ${230 - i * 14}, 180 ${170 - i * 14} S 300 ${110 - i * 14}, 410 ${170 - i * 14}`} stroke="#e3c766" strokeOpacity={0.5 - i * 0.1} strokeWidth={1.6} />
            ))}
          </g>
        ) : (
          <g fill="none" strokeLinecap="round">
            {Array.from({ length: 16 }).map((_, i) => {
              const x = -10 + i * 18;
              const y1 = 150 + Math.sin(i * 0.75) * 40;
              const y2 = 150 - Math.sin(i * 0.75) * 40;
              return <line key={i} x1={x} y1={y1} x2={x} y2={y2} stroke="#ffffff" strokeOpacity=".22" strokeWidth="1.4" />;
            })}
          </g>
        )}
      </svg>
      {showLoop && (
        // The learning loop, as three small cards: watch, revise, practise.
        <div className="absolute right-3 top-3 flex w-[46%] max-w-[220px] flex-col gap-1.5 sm:right-5 sm:top-5">
          <div className="flex items-center gap-2 rounded-xl bg-white/95 p-2 shadow-lg">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-ink text-brass-soft"><Play className="ml-0.5 size-3.5 fill-current" /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[10px] font-extrabold leading-tight text-ink">{first.lessons[0]}</span>
              <span className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-slate-200"><span className="block h-full w-2/3 rounded-full bg-brass" /></span>
            </span>
          </div>
          <div className="ml-3 flex items-center gap-2 rounded-xl bg-white/90 p-2 shadow-lg">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700"><FileText className="size-3.5" /></span>
            <span className="min-w-0 text-[10px] font-bold leading-tight text-ink">Revision sheet<span className="block font-semibold text-slate-500">Formulas and traps</span></span>
          </div>
          <div className="ml-6 flex items-center gap-2 rounded-xl bg-white/90 p-2 shadow-lg">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><ListChecks className="size-3.5" /></span>
            <span className="min-w-0 flex-1 text-[10px] font-bold leading-tight text-ink">Practice quiz<span className="block font-semibold text-slate-500">With explanations</span></span>
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-600 text-white"><Check className="size-3" strokeWidth={4} /></span>
          </div>
        </div>
      )}
    </div>
  );
}
