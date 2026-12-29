"use client";

import { Suspense } from "react";
import Link from "@/components/common/AppLink";
import { usePathname } from "next/navigation";
import { paperForMode, rememberExamMode, rememberPaperChoice, useActivePaper, useActiveTabMode, useRememberedPaper, withPaper } from "@/lib/learner-mode";
import { ndaModeLive } from "@/lib/exam-registry";
import PaperTabs, { PAPER_TAB_CLASS, TAB_TONES, type TabTone } from "./PaperTabs";

type ExamModeSwitcherProps = { compact?: boolean; tone?: TabTone };


/** "CDS" when the CDS Maths or English paper tab is active (CAPF has neither), otherwise "CDS/CAPF". */
function UpscLabel() {
  const paper = useActivePaper();
  return <>{paper === "maths" || paper === "english" ? "CDS" : "CDS/CAPF"}</>;
}

/** Exam tabs. `base` is where CDS/CAPF and NDA open: the dashboard from the sidebar, the current page on Drill/Decode. */
export function ModeLinks({ isAfcat, tone, base = "/dashboard", showAfcat = true }: {
  isAfcat: boolean; tone: TabTone; base?: string; showAfcat?: boolean;
}) {
  const { active: ACTIVE, idle: IDLE } = TAB_TONES[tone];
  const remembered = useRememberedPaper();
  const tabMode = useActiveTabMode();
  const isNda = !isAfcat && tabMode === "nda";
  const isCds = !isAfcat && !isNda;
  // Each mode reopens the paper tab the learner last chose inside it.
  const cdsPaper = paperForMode("cds", remembered);
  const ndaPaper = paperForMode("nda", remembered);
  return (
    <>
      <Link href={withPaper(base, cdsPaper)} onClick={() => { rememberExamMode("cds"); if (cdsPaper) rememberPaperChoice(cdsPaper); }}
        aria-current={isCds ? "page" : undefined} className={`${PAPER_TAB_CLASS} ${isCds ? ACTIVE : IDLE}`}>
        <Suspense fallback="CDS/CAPF"><UpscLabel /></Suspense>
      </Link>
      {ndaModeLive() && (
        <Link href={withPaper(base, ndaPaper)} onClick={() => { rememberExamMode("nda"); if (ndaPaper) rememberPaperChoice(ndaPaper); }}
          aria-current={isNda ? "page" : undefined} className={`${PAPER_TAB_CLASS} ${isNda ? ACTIVE : IDLE}`}>
          NDA
        </Link>
      )}
      {showAfcat && <Link href="/afcat/dashboard" onClick={() => rememberExamMode("afcat")} aria-current={isAfcat ? "page" : undefined}
        className={`${PAPER_TAB_CLASS} ${isAfcat ? ACTIVE : IDLE}`}>
        AFCAT
      </Link>}
    </>
  );
}

export default function ExamModeSwitcher({ compact = false, tone = "light" }: ExamModeSwitcherProps) {
  const pathname = usePathname();
  const isAfcat = pathname === "/afcat" || pathname.startsWith("/afcat/");
  return (
    <nav aria-label="Exam mode" className={compact ? "inline-flex flex-col gap-1.5" : "space-y-2"}>
      {!compact && <p className={`font-mono text-[10px] font-semibold uppercase tracking-[0.2em] ${tone === "dark" ? "text-slate-400" : "text-slate-500"}`}>Exam</p>}
      <div className={TAB_TONES[tone].group}>
        <Suspense fallback={null}><ModeLinks isAfcat={isAfcat} tone={tone} /></Suspense>
      </div>
      {!isAfcat && <PaperTabs tone={tone} />}
    </nav>
  );
}
