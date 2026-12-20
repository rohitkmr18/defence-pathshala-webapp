import {
  Atom, Beaker, Bone, Brain, Check, CircuitBoard, Dna, Droplets, Eye, Factory, FileText, Fish, Flame, FlaskConical, FlaskRound, Fuel, Gauge,
  Hexagon, HeartPulse, Leaf, Lightbulb, ListChecks, Magnet, Microscope, Orbit, Pipette, Play, Rainbow, Sprout, Telescope, TestTube,
  Thermometer, Waves, Zap, type LucideIcon,
} from "lucide-react";
import type { CatalogueCourse } from "@/lib/learn/catalogue";

const BG: Record<string, string> = {
  physics: "radial-gradient(120% 90% at 85% 10%, #285ff2 0%, #16294a 48%, #0a1628 100%)",
  biology: "radial-gradient(120% 90% at 85% 10%, #0f766e 0%, #103a3a 48%, #0a1628 100%)",
  chemistry: "radial-gradient(120% 90% at 85% 10%, #b45309 0%, #3f2a14 48%, #0a1628 100%)",
};

/**
 * Course artwork that shows what a learner gets: a lesson video, its revision sheet and a
 * scored quiz, over a restrained subject motif. Drawn in code, so it loads instantly and
 * never needs a stock photo. Inline styles keep the background visible on every browser.
 */
// Subject icons scattered as a quiet background pattern: [icon, left %, top %, size px, rotation deg].
type Mark = [LucideIcon, number, number, number, number];
const MARKS: Record<string, Mark[]> = {
  physics: [
    [Atom, 74, 8, 58, -12], [Magnet, 90, 46, 34, 18], [Zap, 56, 30, 26, 10], [Lightbulb, 36, 6, 30, -8],
    [Waves, 66, 62, 40, 0], [Orbit, 14, 30, 34, 14], [CircuitBoard, 44, 52, 30, -6], [Telescope, 84, 82, 30, -20],
    [Gauge, 4, 6, 26, 0], [Thermometer, 24, 70, 24, 22], [Rainbow, 92, 14, 26, 0],
  ],
  biology: [
    [Dna, 74, 6, 60, 18], [Microscope, 90, 48, 34, -10], [Leaf, 54, 28, 28, -24], [HeartPulse, 36, 6, 30, 0],
    [Brain, 66, 62, 38, 8], [Sprout, 14, 30, 32, -6], [Eye, 44, 52, 28, 0], [Fish, 84, 84, 30, 12],
    [Bone, 4, 6, 26, 30], [Leaf, 24, 70, 22, 40], [Dna, 93, 18, 24, -20],
  ],
  chemistry: [
    [FlaskConical, 74, 6, 58, -10], [Hexagon, 90, 46, 34, 30], [TestTube, 54, 28, 28, 20], [Beaker, 36, 6, 30, 0],
    [FlaskRound, 66, 62, 38, 8], [Flame, 14, 30, 30, -6], [Pipette, 44, 52, 28, -30], [Fuel, 84, 84, 28, 0],
    [Droplets, 4, 6, 26, 0], [Factory, 24, 70, 24, 0], [Hexagon, 93, 16, 22, 0],
  ],
};

export default function CourseArt({ course, className = "", showLoop = true }: { course: CatalogueCourse; className?: string; showLoop?: boolean }) {
  const physics = course.sku === "physics";
  const first = course.modules[0];
  return (
    <div aria-hidden className={`isolate overflow-hidden ${className || "relative"}`} style={{ background: BG[course.sku] ?? BG.physics }}>
      <div className="dp-blueprint absolute inset-0" />
      <div className="absolute inset-0">
        {(MARKS[course.sku] ?? MARKS.physics).map(([Icon, left, top, size, rot], i) => (
          <Icon key={i} className="absolute text-white" strokeWidth={1.4}
            style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, opacity: size > 40 ? 0.32 : 0.22, transform: `rotate(${rot}deg)` }} />
        ))}
      </div>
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
