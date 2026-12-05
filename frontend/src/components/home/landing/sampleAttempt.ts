import { EXAM_REGISTRY } from "@/lib/exam-registry";

/**
 * Representative attempts that drive the landing debrief visuals. Scores are computed from the
 * registry's real marking scheme, so every number on screen is arithmetically consistent with
 * how the actual mock report scores a paper.
 */
interface SubjectSeed { subject: string; total: number; correct: number; wrong: number; avgSeconds: number }
interface AttemptSeed { exam: string; paperId: string; title: string; timeUsedSeconds: number; nextTopic: string; nextReason: string; subjects: SubjectSeed[] }

const SEEDS: AttemptSeed[] = [
  {
    exam: "cds", paperId: "cds-gk", title: "CDS General Knowledge · DP Mock 03", timeUsedSeconds: 6360,
    nextTopic: "Modern History — Revolt of 1857 & Governor-Generals", nextReason: "Weakest subject in this attempt · 5 wrong, −1.39 marks",
    subjects: [
      { subject: "Polity", total: 18, correct: 14, wrong: 2, avgSeconds: 48 },
      { subject: "History", total: 22, correct: 14, wrong: 5, avgSeconds: 71 },
      { subject: "Geography", total: 20, correct: 13, wrong: 4, avgSeconds: 62 },
      { subject: "Economy", total: 14, correct: 9, wrong: 3, avgSeconds: 66 },
      { subject: "Science & Tech", total: 26, correct: 18, wrong: 4, avgSeconds: 52 },
      { subject: "Current Affairs", total: 20, correct: 10, wrong: 4, avgSeconds: 44 },
    ],
  },
  {
    exam: "capf", paperId: "capf-p1", title: "CAPF AC Paper I · DP Mock 02", timeUsedSeconds: 6840,
    nextTopic: "Modern India — Freedom struggle, 1905–1920", nextReason: "Weakest subject in this attempt · 5 wrong, −3.35 marks",
    subjects: [
      { subject: "Polity", total: 20, correct: 15, wrong: 3, avgSeconds: 50 },
      { subject: "History", total: 20, correct: 12, wrong: 5, avgSeconds: 68 },
      { subject: "Geography", total: 18, correct: 12, wrong: 3, avgSeconds: 60 },
      { subject: "Economy", total: 15, correct: 10, wrong: 3, avgSeconds: 64 },
      { subject: "Science & Tech", total: 22, correct: 16, wrong: 3, avgSeconds: 49 },
      { subject: "Mental Ability", total: 30, correct: 22, wrong: 4, avgSeconds: 78 },
    ],
  },
  {
    exam: "nda", paperId: "nda-maths", title: "NDA Mathematics · DP Mock 01", timeUsedSeconds: 8580,
    nextTopic: "Calculus — Definite integrals & area under curves", nextReason: "Weakest area in this attempt · 6 wrong, −4.98 marks",
    subjects: [
      { subject: "Algebra", total: 24, correct: 15, wrong: 5, avgSeconds: 82 },
      { subject: "Trigonometry", total: 18, correct: 11, wrong: 4, avgSeconds: 88 },
      { subject: "Calculus", total: 26, correct: 14, wrong: 6, avgSeconds: 104 },
      { subject: "Matrices", total: 14, correct: 10, wrong: 2, avgSeconds: 70 },
      { subject: "Statistics", total: 20, correct: 13, wrong: 3, avgSeconds: 76 },
      { subject: "Vectors & 3D", total: 18, correct: 9, wrong: 3, avgSeconds: 96 },
    ],
  },
  {
    exam: "afcat", paperId: "afcat-written", title: "AFCAT Written · Full Mock 04", timeUsedSeconds: 6900,
    nextTopic: "Numerical Ability — Time, speed & distance", nextReason: "Weakest section in this attempt · 4 wrong, −4.00 marks",
    subjects: [
      { subject: "General Awareness", total: 25, correct: 15, wrong: 5, avgSeconds: 30 },
      { subject: "Verbal Ability", total: 30, correct: 22, wrong: 4, avgSeconds: 42 },
      { subject: "Numerical Ability", total: 20, correct: 12, wrong: 4, avgSeconds: 118 },
      { subject: "Reasoning", total: 25, correct: 19, wrong: 3, avgSeconds: 84 },
    ],
  },
];

export type Outcome = "correct" | "wrong" | "skipped";

export interface SampleSubject extends SubjectSeed { skipped: number; accuracy: number; net: number; negatives: number }
export interface SampleAttempt {
  exam: string; title: string; paperLabel: string;
  totalQuestions: number; maxMarks: number; minutes: number;
  correctLabel: string; wrongLabel: string; wrongPenalty: number;
  correct: number; wrong: number; skipped: number; attempted: number;
  score: number; rawScore: number; negatives: number; accuracy: number;
  timeUsedSeconds: number; avgSeconds: number;
  nextTopic: string; nextReason: string;
  subjects: SampleSubject[];
  map: { subject: string; outcome: Outcome }[];
}

function paperFor(id: string) {
  for (const exam of EXAM_REGISTRY) for (const paper of exam.papers) if (paper.id === id) return paper;
  throw new Error(`Unknown paper ${id}`);
}

/** Deterministic shuffle so server and client render the same question map. */
function seededShuffle<T>(list: T[], seed: number): T[] {
  const out = [...list];
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function build(seed: AttemptSeed): SampleAttempt {
  const paper = paperFor(seed.paperId);
  const marking = paper.marking!;
  const subjects: SampleSubject[] = seed.subjects.map((s) => {
    const attempted = s.correct + s.wrong;
    return {
      ...s,
      skipped: s.total - attempted,
      accuracy: attempted ? (s.correct / attempted) * 100 : 0,
      net: s.correct * marking.correct - s.wrong * marking.wrong,
      negatives: s.wrong * marking.wrong,
    };
  });
  const correct = subjects.reduce((a, s) => a + s.correct, 0);
  const wrong = subjects.reduce((a, s) => a + s.wrong, 0);
  const total = subjects.reduce((a, s) => a + s.total, 0);
  const attempted = correct + wrong;
  const map = seededShuffle(
    subjects.flatMap((s) => [
      ...Array.from({ length: s.correct }, () => ({ subject: s.subject, outcome: "correct" as Outcome })),
      ...Array.from({ length: s.wrong }, () => ({ subject: s.subject, outcome: "wrong" as Outcome })),
      ...Array.from({ length: s.skipped }, () => ({ subject: s.subject, outcome: "skipped" as Outcome })),
    ]),
    total * 7 + correct,
  );
  return {
    exam: seed.exam, title: seed.title, paperLabel: paper.label,
    totalQuestions: total, maxMarks: paper.maxMarks, minutes: paper.minutes,
    correctLabel: marking.correctLabel, wrongLabel: marking.wrongLabel, wrongPenalty: marking.wrong,
    correct, wrong, skipped: total - attempted, attempted,
    rawScore: correct * marking.correct,
    negatives: wrong * marking.wrong,
    score: correct * marking.correct - wrong * marking.wrong,
    accuracy: (correct / attempted) * 100,
    timeUsedSeconds: seed.timeUsedSeconds,
    avgSeconds: Math.round(seed.timeUsedSeconds / attempted),
    nextTopic: seed.nextTopic, nextReason: seed.nextReason,
    subjects, map,
  };
}

const ATTEMPTS = Object.fromEntries(SEEDS.map((s) => [s.exam, build(s)]));
export const sampleAttemptFor = (exam: string): SampleAttempt => ATTEMPTS[exam] ?? ATTEMPTS.cds;

export function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h ? `${h}h ${m.toString().padStart(2, "0")}m` : `${m}m`;
}
