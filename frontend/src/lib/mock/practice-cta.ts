import type { SeparatePaperTabId } from "@/lib/exam-registry";

const EXAMS = {
  CDS: "CDS",
  NDA: "NDA",
  AFCAT: "AFCAT",
  CAPF: "CAPF",
  "CAPF-AC": "CAPF",
  "CAPF (AC)": "CAPF",
} as const;

type Exam = (typeof EXAMS)[keyof typeof EXAMS];

/** Link only to papers already offered by Full Mocks, never to an attempt or checkout. */
export function practiceMockDestination(exams: readonly string[], paper?: SeparatePaperTabId | null) {
  const selection = [...new Set(exams.map((value) => EXAMS[value.trim().toUpperCase() as keyof typeof EXAMS]))];
  const selected = selection.length === 1 ? selection[0] : undefined;
  let exam: Exam | undefined = selected;
  let mockPaper: string | undefined;
  if (paper === "nda-maths" || paper === "nda-gat") {
    exam = "NDA";
    mockPaper = paper;
  } else if (exam === "CDS" && paper !== "maths") {
    mockPaper = paper === "english" ? "cds-english" : "cds-gk";
  } else if (exam === "CAPF") {
    mockPaper = "capf-p1";
  } else if (exam === "AFCAT") {
    mockPaper = "afcat-full";
  }
  if (!exam) return { href: "/mock-tests", label: "Explore full mocks" };
  const query = new URLSearchParams({ exam });
  if (mockPaper) query.set("paper", mockPaper);
  return { href: `/mock-tests?${query}`, label: mockPaper ? `Attempt a ${exam} mock` : `Explore ${exam} mocks` };
}
