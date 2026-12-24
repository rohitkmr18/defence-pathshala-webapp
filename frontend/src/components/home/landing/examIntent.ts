import { rememberExamMode, rememberPaperChoice } from "@/lib/learner-mode";
import { examLabel, examLinks } from "./landingExam";

/** Carries the exam chosen on the landing page into practice, so the learner is not asked twice. */
export function rememberIntent(exam: string) {
  if (!exam) return;
  const links = examLinks(exam);
  if (links.afcat) rememberExamMode("afcat");
  else { rememberExamMode(links.nda ? "nda" : "cds"); rememberPaperChoice(links.entryPaper); }
}
export const freeMockLabel = (exam: string) => (exam ? `Take a free ${examLabel(exam)} mock` : "Take a free mock");
