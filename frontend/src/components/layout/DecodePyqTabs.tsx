"use client";

import PaperTabs from "./PaperTabs";

/** The two views of the single "Decode PYQs" page. */
export const DECODE_PYQ_TABS = [
  { id: "practice", label: "Drill", href: "/dashboard/practice" },
  { id: "explore", label: "Decode", href: "/dashboard/question-bank" },
] as const;

export function isDecodePyqPath(pathname: string): boolean {
  const path = pathname.split(/[?#]/)[0];
  return DECODE_PYQ_TABS.some(tab => path === tab.href || path.startsWith(`${tab.href}/`));
}

/**
 * Subject (paper) switch at the top of the Command Centre, Drill and Decode: GS / Maths / English, or NDA Maths / GAT.
 * Drill vs Decode is in the main navigation, so it is not repeated here.
 */
export default function DecodePyqTabs() {
  return (
    <div className="mb-5 flex items-center gap-3 sm:mb-6 [&:not(:has(nav))]:hidden">
      <span className="shrink-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">Subject</span>
      <div className="min-w-0 flex-1 sm:flex-none [&_nav]:w-full sm:[&_nav]:w-auto sm:[&_a]:px-5">
        <PaperTabs />
      </div>
    </div>
  );
}
