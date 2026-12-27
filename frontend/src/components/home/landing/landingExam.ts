import { liveExams, ndaModeLive, defaultTabForMode } from "@/lib/exam-registry";
import { rememberExamMode, rememberPaperChoice } from "@/lib/learner-mode";

// NDA appears once one of its papers is live.
const ORDER = ["cds", "capf", "nda", "afcat"];
export const examLabel = (slug: string) => (slug === "capf" ? "CAPF AC" : slug.toUpperCase());
export const LANDING_EXAMS = liveExams()
  .filter((exam) => ORDER.includes(exam.slug) && (exam.slug !== "nda" || ndaModeLive()))
  .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug))
  .map((exam) => ({ slug: exam.slug as string, label: examLabel(exam.slug) }));
const NDA_ENTRY_TAB = defaultTabForMode("nda") ?? "nda-maths";

/** Where "keep going" leads: free past questions, or for AFCAT, whose papers are not published, the free practice set. */
export function questionsHref(exam: string) {
  if (exam === "afcat") return "/afcat/sample-questions";
  if (exam === "nda") return `/dashboard/practice?origin=home&paper=${NDA_ENTRY_TAB}&exam=NDA`;
  return `/dashboard/practice?origin=home&paper=gs&exam=${exam === "capf" ? "CAPF-AC" : "CDS"}`;
}
/** Decode, opened on the chosen exam. */
export const decodeHref = (exam: string | null) => (exam === "nda" ? `/dashboard/question-bank?paper=${NDA_ENTRY_TAB}` : exam ? `/dashboard/question-bank?paper=gs&exam=${exam === "capf" ? "CAPF-AC" : "CDS"}` : "/dashboard/question-bank");
/** Opens on the chosen exam and paper, so the next tap can be the mock itself. */
export const mocksHref = (exam: string) => (exam === "nda" ? "/mock-tests?exam=NDA#available-mocks" : exam === "afcat" ? "/afcat" : exam === "capf" ? "/mock-tests?exam=CAPF&paper=capf-p1#available-mocks" : "/mock-tests?exam=CDS&paper=cds-gk#available-mocks");

/** Carries the exam chosen here into practice, so the learner is not asked twice. */
export function rememberIntent(exam: string) {
  if (exam === "afcat") rememberExamMode("afcat");
  else { rememberExamMode(exam === "nda" ? "nda" : "cds"); rememberPaperChoice(exam === "nda" ? NDA_ENTRY_TAB : "gs"); }
}
