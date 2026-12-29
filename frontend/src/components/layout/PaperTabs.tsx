"use client";

import { Suspense } from "react";
import Link from "@/components/common/AppLink";
import { usePathname, useSearchParams } from "next/navigation";
import { rememberPaperChoice } from "@/lib/learner-mode";
import { PAPER_TAB_PARAM, parsePaperTab, tabMode, visiblePaperTabs } from "@/lib/exam-registry";

/** Paths where the paper tab (GS / Maths / English, or NDA Maths / GAT) applies. */
const PAPER_AWARE_PATHS = ["/dashboard/practice", "/dashboard/question-bank"];
const PAPER_AWARE_EXACT = ["/dashboard"];

/** Shared with the exam switcher so both rows have identical size. */
export const PAPER_TAB_GROUP_CLASS = "flex gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1";
export const PAPER_TAB_CLASS = "flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-center text-xs font-semibold transition-colors";
export type TabTone = "light" | "dark";
/** Group, active and idle classes for the light pages and the ink sidebar. */
export const TAB_TONES: Record<TabTone, { group: string; active: string; idle: string }> = {
  light: { group: PAPER_TAB_GROUP_CLASS, active: "bg-white text-blue-700 shadow-sm", idle: "text-slate-600 hover:bg-white/70" },
  dark: { group: "flex gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1", active: "bg-white text-ink shadow-sm", idle: "text-slate-300 hover:bg-white/10 hover:text-white" },
};

function PaperTabsInner({ tone }: { tone: TabTone }) {
  const t = TAB_TONES[tone];
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = parsePaperTab(searchParams.get(PAPER_TAB_PARAM));
  const mode = tabMode(active);
  const tabs = visiblePaperTabs(mode);
  const applies = PAPER_AWARE_EXACT.includes(pathname) || PAPER_AWARE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  // Only the picker pages carry the tab; session/full-paper screens keep the paper from their own URL.
  // CDS/CAPF shows tabs only when there is a choice beyond GS; NDA always shows which paper is open.
  const minTabs = mode === "nda" ? 1 : 2;
  if (!applies || tabs.length < minTabs || pathname.includes("/session") || pathname.includes("/full-paper")) return null;
  const hrefFor = (id: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (id === "gs") next.delete(PAPER_TAB_PARAM); else next.set(PAPER_TAB_PARAM, id);
    // Filters from another paper's taxonomy do not carry over.
    for (const key of ["exam", "exams", "subject", "subjects", "topic", "topics", "subtopic", "subtopics", "year", "years", "cycle", "cycles"]) next.delete(key);
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  return (
    <nav aria-label="Paper" className={t.group}>
      {tabs.map((tab) => (
        <Link key={tab.id} href={hrefFor(tab.id)} replace onClick={() => rememberPaperChoice(tab.id)} aria-current={active === tab.id ? "page" : undefined}
          className={`${PAPER_TAB_CLASS} ${active === tab.id ? t.active : t.idle}`}>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

export default function PaperTabs({ tone = "light" }: { tone?: TabTone }) {
  return <Suspense fallback={null}><PaperTabsInner tone={tone} /></Suspense>;
}
