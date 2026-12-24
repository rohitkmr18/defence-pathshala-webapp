import { EXAM_REGISTRY } from "@/lib/exam-registry";

/**
 * Sample attempts for the mock section, labelled as samples on the page. Scores are computed from the
 * registry's real marking scheme, so they add up exactly as a real mock report does.
 */
interface SubjectSeed { subject: string; total: number; correct: number; wrong: number }
interface AttemptSeed { exam: string; paperId: string; title: string; subjects: SubjectSeed[] }

const SEEDS: AttemptSeed[] = [
  {
    exam: "cds", paperId: "cds-gk", title: "CDS General Knowledge, DP Mock 03",
    subjects: [
      { subject: "Polity", total: 18, correct: 14, wrong: 2 },
      { subject: "History", total: 22, correct: 14, wrong: 5 },
      { subject: "Geography", total: 20, correct: 13, wrong: 4 },
      { subject: "Economy", total: 14, correct: 9, wrong: 3 },
      { subject: "Science & Tech", total: 26, correct: 18, wrong: 4 },
      { subject: "Current Affairs", total: 20, correct: 10, wrong: 4 },
    ],
  },
  {
    exam: "capf", paperId: "capf-p1", title: "CAPF AC Paper I, DP Mock 02",
    subjects: [
      { subject: "Polity", total: 20, correct: 15, wrong: 3 },
      { subject: "History", total: 20, correct: 12, wrong: 5 },
      { subject: "Geography", total: 18, correct: 12, wrong: 3 },
      { subject: "Economy", total: 15, correct: 10, wrong: 3 },
      { subject: "Science & Tech", total: 22, correct: 16, wrong: 3 },
      { subject: "Mental Ability", total: 30, correct: 22, wrong: 4 },
    ],
  },
  {
    exam: "nda", paperId: "nda-maths", title: "NDA Mathematics, DP Mock 01",
    subjects: [
      { subject: "Algebra", total: 24, correct: 15, wrong: 5 },
      { subject: "Trigonometry", total: 18, correct: 11, wrong: 4 },
      { subject: "Calculus", total: 26, correct: 14, wrong: 6 },
      { subject: "Matrices", total: 14, correct: 10, wrong: 2 },
      { subject: "Statistics", total: 20, correct: 13, wrong: 3 },
      { subject: "Vectors & 3D", total: 18, correct: 9, wrong: 3 },
    ],
  },
  {
    exam: "afcat", paperId: "afcat-written", title: "AFCAT Written, Full Mock 04",
    subjects: [
      { subject: "General Awareness", total: 25, correct: 15, wrong: 5 },
      { subject: "Verbal Ability", total: 30, correct: 22, wrong: 4 },
      { subject: "Numerical Ability", total: 20, correct: 12, wrong: 4 },
      { subject: "Reasoning", total: 25, correct: 19, wrong: 3 },
    ],
  },
];

export interface SampleAttempt { exam: string; title: string; maxMarks: number; score: number; subjects: (SubjectSeed & { negatives: number })[] }

function paperFor(id: string) {
  for (const exam of EXAM_REGISTRY) for (const paper of exam.papers) if (paper.id === id) return paper;
  throw new Error(`Unknown paper ${id}`);
}

function build(seed: AttemptSeed): SampleAttempt {
  const paper = paperFor(seed.paperId), marking = paper.marking!;
  return {
    exam: seed.exam, title: seed.title, maxMarks: paper.maxMarks,
    score: seed.subjects.reduce((sum, s) => sum + s.correct * marking.correct - s.wrong * marking.wrong, 0),
    subjects: seed.subjects.map((s) => ({ ...s, negatives: s.wrong * marking.wrong })),
  };
}

const ATTEMPTS = Object.fromEntries(SEEDS.map((s) => [s.exam, build(s)]));
export const sampleAttemptFor = (exam: string): SampleAttempt => ATTEMPTS[exam] ?? ATTEMPTS.cds;
