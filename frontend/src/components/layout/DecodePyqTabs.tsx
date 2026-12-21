"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Crosshair, PenLine, Radar } from "lucide-react";
import { useShowCapfPaper2 } from "@/lib/capf-paper2-audience";
import PaperTabs, { TAB_TONES } from "./PaperTabs";
import { ModeLinks } from "./ExamModeSwitcher";
import { LEARN_ON } from "@/lib/learn/mode";

/** The two views of the single "Decode PYQs" page. */
export const DECODE_PYQ_TABS = [
  { id: "practice", label: "Drill", href: "/dashboard/practice" },
  { id: "explore", label: "Decode", href: "/dashboard/question-bank" },
] as const;

export function isDecodePyqPath(pathname: string): boolean {
  const path = pathname.split(/[?#]/)[0];
  return DECODE_PYQ_TABS.some(tab => path === tab.href || path.startsWith(`${tab.href}/`));
}

/** Learn pilot: Drill and Decode read as one PYQs page with two switchable views. */
export function PyqViewSwitch({ showCapf = true }: { showCapf?: boolean } = {}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.size ? `?${params.toString()}` : "";
  const capf2 = useShowCapfPaper2();
  const views = [
    { href: "/dashboard/practice", label: "Drill", note: "Practise PYQs", icon: Crosshair },
    { href: "/dashboard/question-bank", label: "Decode", note: "See what UPSC repeats", icon: Radar },
    // CAPF Paper II is descriptive: its own page, offered beside Drill and Decode for CAPF learners and guests.
    ...(!showCapf || !capf2 ? [] : [{ href: "/dashboard/capf-paper-2", label: "CAPF Paper II", note: "Essays", icon: PenLine }]),
  ];
  return (
    <nav aria-label="PYQ view" className={`grid gap-1 rounded-2xl bg-ink p-1 shadow-sm ${views.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
      {views.map(v => {
        const on = pathname === v.href || pathname.startsWith(`${v.href}/`);
        return (
          <Link key={v.href} href={`${v.href}${query}`} aria-current={on ? "page" : undefined}
            className={`flex min-h-12 min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 text-xs transition sm:text-sm ${on ? "bg-white font-extrabold text-ink shadow" : "font-bold text-slate-300 hover:bg-white/10 hover:text-white"}`}>
            <v.icon aria-hidden className={`size-4 ${on ? "text-ink" : "text-brass-soft"}`} />
            <span className="truncate">{v.label}<span className={`hidden text-xs font-semibold lg:inline ${on ? "text-slate-500" : "text-slate-400"}`}> · {v.note}</span></span>
          </Link>
        );
      })}
    </nav>
  );
}

const LABEL = "w-16 shrink-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500";
const ROW = "min-w-0 flex-1 sm:flex-none [&_a]:min-h-10 sm:[&_a]:px-5";

/**
 * Shared exam and subject switches. The dashboard shows AFCAT alongside CDS/CAPF and NDA;
 * Drill and Decode only show exams with a PYQ workflow.
 */
export default function DecodePyqTabs({ dashboard = false, isAfcat = false, showSubjects = true }: {
  dashboard?: boolean; isAfcat?: boolean; showSubjects?: boolean;
}) {
  const pathname = usePathname();
  const mergedPyqView = !dashboard && LEARN_ON && isDecodePyqPath(pathname);
  return (
    <div className="mb-5 space-y-2.5 sm:mb-6">
      {mergedPyqView && <Suspense fallback={null}><PyqViewSwitch showCapf={false} /></Suspense>}
      {!mergedPyqView && <div className="flex items-center gap-3">
        <span className={LABEL}>Exam</span>
        <nav aria-label="Exam" className={`${ROW} ${TAB_TONES.light.group}`}>
          <Suspense fallback={null}><ModeLinks isAfcat={isAfcat} tone="light" base={dashboard ? "/dashboard" : pathname} showAfcat={dashboard} /></Suspense>
        </nav>
      </div>}
      {showSubjects && !isAfcat && !mergedPyqView && <div className="flex items-center gap-3 [&:not(:has(nav))]:hidden">
        <span className={LABEL}>Subject</span>
        <div className={`${ROW} [&_nav]:w-full sm:[&_nav]:w-auto`}>
          <PaperTabs />
        </div>
      </div>}
    </div>
  );
}
