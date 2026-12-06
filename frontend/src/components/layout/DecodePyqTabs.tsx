"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import PaperTabs, { TAB_TONES } from "./PaperTabs";
import { ModeLinks } from "./ExamModeSwitcher";

/** The two views of the single "Decode PYQs" page. */
export const DECODE_PYQ_TABS = [
  { id: "practice", label: "Drill", href: "/dashboard/practice" },
  { id: "explore", label: "Decode", href: "/dashboard/question-bank" },
] as const;

export function isDecodePyqPath(pathname: string): boolean {
  const path = pathname.split(/[?#]/)[0];
  return DECODE_PYQ_TABS.some(tab => path === tab.href || path.startsWith(`${tab.href}/`));
}

const LABEL = "w-16 shrink-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500";
const ROW = "min-w-0 flex-1 sm:flex-none [&_a]:min-h-10 sm:[&_a]:px-5";

/**
 * Exam (CDS/CAPF · NDA · AFCAT) and Subject (GS / Maths / English, or NDA Maths / GAT) switches at the
 * top of the Command Centre, Drill and Decode. CDS/CAPF and NDA stay on the same page; AFCAT opens its
 * own dashboard. The Subject row hides itself when the exam has only one paper.
 */
export default function DecodePyqTabs() {
  const pathname = usePathname();
  return (
    <div className="mb-5 space-y-2.5 sm:mb-6">
      <div className="flex items-center gap-3">
        <span className={LABEL}>Exam</span>
        <nav aria-label="Exam" className={`${ROW} ${TAB_TONES.light.group}`}>
          <Suspense fallback={null}><ModeLinks isAfcat={false} tone="light" base={pathname} /></Suspense>
        </nav>
      </div>
      <div className="flex items-center gap-3 [&:not(:has(nav))]:hidden">
        <span className={LABEL}>Subject</span>
        <div className={`${ROW} [&_nav]:w-full sm:[&_nav]:w-auto`}>
          <PaperTabs />
        </div>
      </div>
    </div>
  );
}
