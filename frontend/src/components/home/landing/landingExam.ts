"use client";

import { useEffect, useState } from "react";
import { liveExams, ndaModeLive, defaultTabForMode } from "@/lib/exam-registry";

// NDA appears once one of its papers is live.
const HERO_ORDER = ["cds", "capf", "nda", "afcat"];
export const LANDING_EXAMS = liveExams()
  .filter((exam) => exam.slug !== "nda" || ndaModeLive())
  .sort((a, b) => HERO_ORDER.indexOf(a.slug) - HERO_ORDER.indexOf(b.slug));
export const NDA_ENTRY_TAB = defaultTabForMode("nda") ?? "nda-maths";
export const examLabel = (slug: string) => (slug === "capf" ? "CAPF AC" : LANDING_EXAMS.find((e) => e.slug === slug)?.label ?? slug);

const EVENT = "dp-landing-exam";
/** Nothing is picked until the learner picks: the page speaks to all four exams first. */
const NO_EXAM = "";

function readExam(): string {
  const value = new URLSearchParams(window.location.search).get("exam");
  return LANDING_EXAMS.some((item) => item.slug === value) ? value! : NO_EXAM;
}

/** Selected landing exam, kept in `?exam=` so back/reload work, shared by hero, final CTA and sticky bar. */
export function useLandingExam(): [string, (slug: string) => void] {
  const [exam, setExamState] = useState(NO_EXAM);
  useEffect(() => {
    const sync = () => setExamState(readExam());
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener(EVENT, sync);
    };
  }, []);
  const setExam = (slug: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("exam", slug);
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event(EVENT));
  };
  return [exam, setExam];
}

/**
 * Landing destinations (PR #249): the primary button is Decode PYQs, which opens the Practice tab
 * of the combined Practice / Explore page; AFCAT has no UPSC PYQ archive, so its primary is the
 * AFCAT Exam Guide. The secondary opens the DP Mock Tests hub, with NDA preselected for NDA learners.
 */
export function examLinks(exam: string) {
  const afcat = exam === "afcat";
  const nda = exam === "nda";
  const entryPaper = nda ? NDA_ENTRY_TAB : "gs";
  const params = `origin=home&paper=${entryPaper}&exam=${nda ? "NDA" : exam === "capf" ? "CAPF-AC" : "CDS"}`;
  const decode = exam ? `/dashboard/practice?${params}` : "/dashboard/practice?origin=home";
  return {
    afcat,
    nda,
    entryPaper,
    primary: afcat ? "/exams/afcat" : decode,
    primaryLabel: afcat ? "AFCAT Exam Guide" : "Decode PYQs",
    /** Decode PYQs for UPSC exams; null for AFCAT. */
    pyqs: afcat ? null : decode,
    mocks: nda ? "/mock-tests?exam=NDA#available-mocks" : "/mock-tests",
    mockLabel: nda ? "Attempt NDA Mocks" : "DP Mock Tests",
  };
}
