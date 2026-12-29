import Link from "@/components/common/AppLink";
import { Atom, BookA, Calculator, Dna, FlaskConical, Globe2, Landmark, LayoutGrid, Lock, Scale, TrendingUp } from "lucide-react";
import { SUBJECTS } from "@/lib/learn/catalogue";

const ICONS: Record<string, typeof Atom> = {
  physics: Atom, biology: Dna, chemistry: FlaskConical, geography: Globe2, history: Landmark,
  polity: Scale, economy: TrendingUp, maths: Calculator, english: BookA,
};

/**
 * One row of subject chips that scrolls sideways on phones and wraps on desktop.
 * It scales past ten subjects without hiding them behind a dropdown, and shows
 * at a glance which subjects are live and which are coming.
 */
export default function SubjectRail({ active, tone = "light" }: { active?: string; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  const live = SUBJECTS.filter((s) => s.live).length;
  return (
    <nav aria-label="Subjects" className="-mx-4 sm:mx-0">
      <ul className="flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        <li className="snap-start">
          <Link href="/learn/courses" aria-current={!active ? "page" : undefined}
            className={`flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-extrabold transition ${!active ? (dark ? "bg-white text-ink" : "bg-ink text-white") : dark ? "bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/15" : "bg-white text-ink ring-1 ring-slate-200 hover:ring-slate-300"}`}>
            <LayoutGrid aria-hidden className="size-4" /> All courses <span className="rounded-full bg-brass-soft px-1.5 text-[10px] font-black text-ink">{live}</span>
          </Link>
        </li>
        {SUBJECTS.map((s) => {
          const Icon = ICONS[s.id] ?? Atom;
          const on = active === s.id;
          if (!s.live)
            return (
              <li key={s.id} className="snap-start">
                <span aria-disabled="true" title={`${s.title} is coming soon`}
                  className={`flex h-11 cursor-not-allowed items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-bold ${dark ? "bg-white/[.04] text-slate-400 ring-1 ring-white/10" : "bg-slate-50 text-slate-400 ring-1 ring-slate-200"}`}>
                  <Icon aria-hidden className="size-4" /> {s.title}
                  <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${dark ? "bg-white/10 text-slate-300" : "bg-slate-200 text-slate-500"}`}><Lock aria-hidden className="size-2.5" /> Soon</span>
                </span>
              </li>
            );
          return (
            <li key={s.id} className="snap-start">
              <Link href={`/learn/courses/${s.id}`} aria-current={on ? "page" : undefined}
                className={`flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-extrabold transition ${on ? (dark ? "bg-brass-soft text-ink" : "bg-ink text-white") : dark ? "bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15" : "bg-white text-ink shadow-sm ring-1 ring-slate-200 hover:ring-ink/40"}`}>
                <Icon aria-hidden className={`size-4 ${on ? "" : dark ? "text-brass-soft" : "text-blue-700"}`} /> {s.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
