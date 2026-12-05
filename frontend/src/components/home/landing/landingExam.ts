"use client";

import { useEffect, useState } from "react";
import { liveExams, ndaModeLive, defaultTabForMode } from "@/lib/exam-registry";

// Landing order: CDS, CAPF AC, NDA, AFCAT (NDA appears once one of its papers is live).
const HERO_ORDER = ["cds", "capf", "nda", "afcat"];
export const LANDING_EXAMS = liveExams()
  .filter((exam) => exam.slug !== "nda" || ndaModeLive())
  .sort((a, b) => HERO_ORDER.indexOf(a.slug) - HERO_ORDER.indexOf(b.slug));
export const NDA_ENTRY_TAB = defaultTabForMode("nda") ?? "nda-maths";
export const examLabel = (slug: string) => (slug === "capf" ? "CAPF AC" : LANDING_EXAMS.find((e) => e.slug === slug)?.label ?? slug);

const EVENT = "dp-landing-exam";

function readExam(): string {
  const value = new URLSearchParams(window.location.search).get("exam");
  return LANDING_EXAMS.some((item) => item.slug === value) ? value! : "cds";
}

/** Selected landing exam, kept in `?exam=` so back/reload work, shared by hero, final CTA and sticky bar. */
export function useLandingExam(): [string, (slug: string) => void] {
  const [exam, setExamState] = useState("cds");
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

/** Practice / PYQ destinations for an exam, preserving the existing URL contract. */
export function examLinks(exam: string) {
  const afcat = exam === "afcat";
  const nda = exam === "nda";
  const entryPaper = nda ? NDA_ENTRY_TAB : "gs";
  const params = `origin=home&paper=${entryPaper}&exam=${nda ? "NDA" : exam === "capf" ? "CAPF-AC" : "CDS"}`;
  return {
    afcat,
    nda,
    entryPaper,
    practice: afcat ? "/afcat" : `/dashboard/practice?${params}`,
    pyqs: afcat ? null : `/dashboard/question-bank?${params}`,
    mocks: afcat ? "/afcat" : exam === "capf" ? "/mock/capf-p1" : exam === "nda" ? "/mock-tests" : "/mock-tests/cds",
    practiceLabel: afcat ? "Explore AFCAT Mocks" : `Start ${examLabel(exam)} Practice`,
  };
}
