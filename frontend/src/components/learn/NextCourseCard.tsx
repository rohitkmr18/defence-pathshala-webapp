import Link from "@/components/common/AppLink";
import { ArrowRight, CloudRain, Compass, FileText, ListChecks, Mountain, PlayCircle, Sparkles, Sun, Waves, Wind, type LucideIcon } from "lucide-react";

type Mark = [LucideIcon, number, number, number, number];
/** Background, exams and icon pattern ([icon, left %, top %, size px, rotation deg]) for each coming subject. */
const LOOK: Record<string, { bg: string; exams: string[]; tagline: string; marks: Mark[] }> = {
  geography: {
    bg: "radial-gradient(120% 90% at 85% 10%, #0e7490 0%, #123247 48%, #0a1628 100%)",
    exams: ["NDA", "CDS", "CAPF"],
    tagline: "Maps, monsoon, landforms and resources",
    marks: [[Mountain, 50, 26, 32, 0], [CloudRain, 42, 54, 28, 0], [Compass, 14, 28, 34, 14], [Wind, 60, 60, 28, 0], [Waves, 26, 66, 26, 0], [Sun, 30, 30, 22, 0]],
  },
};
const PLAIN = { bg: "radial-gradient(120% 90% at 85% 10%, #285ff2 0%, #16294a 48%, #0a1628 100%)", exams: [], tagline: "The next subject in the same format", marks: [] };

/** A globe with its grid and a set of contour lines, drawn in code like the other course art. */
function GlobeArt() {
  return (
    <svg viewBox="0 0 400 225" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMaxYMid slice" fill="none">
      <g stroke="#ffffff" strokeOpacity=".16" strokeWidth="1.2">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M-10 ${196 - i * 15} C 50 ${150 - i * 17}, 95 ${214 - i * 13}, 150 ${182 - i * 15} S 250 ${150 - i * 10}, 410 ${200 - i * 12}`} />
        ))}
      </g>
      <g transform="rotate(-18 322 74)" stroke="#e3c766" strokeWidth="1.4">
        <circle cx="322" cy="74" r="62" fill="#0a1628" fillOpacity=".28" strokeOpacity=".75" />
        <path d="M260 74h124M322 12v124" strokeOpacity=".45" />
        <ellipse cx="322" cy="74" rx="24" ry="62" strokeOpacity=".45" />
        <ellipse cx="322" cy="74" rx="46" ry="62" strokeOpacity=".45" />
        <path d="M269 42Q322 58 375 42M269 106Q322 90 375 106" strokeOpacity=".45" />
      </g>
    </svg>
  );
}

/** The subject coming next, in the same card as the courses on sale, with free questions to practise meanwhile. */
export default function NextCourseCard({ id, title }: { id: string; title: string }) {
  const look = LOOK[id] ?? PLAIN;
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative isolate h-56 overflow-hidden sm:h-60" style={{ background: look.bg }}>
        <div aria-hidden className="absolute inset-0">
          <div className="dp-blueprint absolute inset-0" />
          {look.marks.map(([Icon, left, top, size, rot], i) => (
            <Icon key={i} className="absolute text-white" strokeWidth={1.4} style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, opacity: 0.22, transform: `rotate(${rot}deg)` }} />
          ))}
          {id === "geography" && <GlobeArt />}
        </div>
        <div className="absolute inset-0 flex flex-col justify-between p-5 text-white">
          <div className="flex flex-wrap gap-1.5">
            {look.exams.map((e) => <span key={e} className="rounded-full bg-white/12 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ring-1 ring-white/20">{e}</span>)}
          </div>
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-brass-soft px-3 py-1 text-xs font-extrabold text-ink"><Sparkles aria-hidden className="size-3.5" /> Coming next</p>
            <h3 className="mt-2 text-3xl font-black tracking-tight">{title}</h3>
            <p className="text-sm text-slate-200">{look.tagline}</p>
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <ul className="grid grid-cols-3 gap-2 text-center">
          {([[PlayCircle, "Watch", "video lessons"], [FileText, "Revise", "revision sheets"], [ListChecks, "Practise", "exam-style MCQs"]] as const).map(([Icon, verb, label]) => (
            <li key={verb} className="rounded-xl bg-field p-2.5">
              <Icon aria-hidden className="mx-auto size-4 text-slate-500" />
              <p className="mt-1 font-black text-ink">{verb}</p>
              <p className="text-[11px] text-slate-600">{label}</p>
            </li>
          ))}
        </ul>
        <p className="text-sm leading-relaxed text-slate-700">{title} is the next course, in the same format as the courses already open. Until it opens, you can practise {title} previous year questions for free.</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-sm font-extrabold text-slate-600">In the making</span>
          <Link href={`/pyqs/cds/${id}`} className="inline-flex items-center gap-1 rounded-xl bg-ink px-4 py-2.5 text-sm font-extrabold text-white hover:bg-ink-3">{title} PYQs <ArrowRight aria-hidden className="size-4" /></Link>
        </div>
      </div>
    </article>
  );
}
