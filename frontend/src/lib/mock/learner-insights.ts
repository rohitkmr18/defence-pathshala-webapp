import type { LearnerIntelligence, LearnerMistake } from "../learner-intelligence";

export type PremiumMockSource = "full" | "sectional";
export type PremiumMockSummary = {
  title: string; exam: string; completedAt: string; accuracy: number | null;
  score: number; maxMarks: number; href: string;
};
type Rollup = { submittedCount: number; latest: PremiumMockSummary | null };
export type PremiumMockPerformance = {
  full: Rollup; sectional: Rollup;
  afcat: { full: Rollup; sectional: Rollup };
};
type Engine = "generic" | "afcat" | "sectional";
type Location = { engine: Engine; run_id: string; attempt_id: string | null; paper_id: string | null };
type Run = Location & { title: string; exam: string; completed_at: string; correct: number; incorrect: number; score: number; max_marks: number };
type Group = Location & { source: PremiumMockSource; exam: string; subject: string; topic: string; count: number };
type RawMistake = Omit<Group,"count"> & { question_id: string; stem: string; explanation: string | null; selected: string; correct: string; completed_at: string; seconds: number | null };
export type RawMockInsights = {
  unresolved: number; recent: RawMistake[]; groups: Group[];
  rollups: { scope: "all" | "afcat"; source: PremiumMockSource; count: number; latest: Run | null }[];
};
export type MockInsights = { mistakes: LearnerIntelligence["mistakes"]; premiumMocks: PremiumMockPerformance };

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const supportedPapers = new Set(["cds-gk", "cds-english", "cds-maths", "capf-p1", "nda-maths", "nda-gat"]);

function reviewHref({ engine, run_id, attempt_id, paper_id }: Location) {
  if (!uuid.test(run_id)) return "/mock-tests";
  if (engine === "afcat") return `/afcat/lab?session=${run_id}`;
  if (engine === "sectional" && attempt_id && uuid.test(attempt_id)) {
    return `/mock-tests/sectional/${attempt_id}?review=${run_id}`;
  }
  if (engine === "generic" && paper_id && supportedPapers.has(paper_id)) return `/mock/${paper_id}/${run_id}`;
  return "/mock-tests";
}

export function projectPremiumMockInsights(raw: RawMockInsights): MockInsights {
  function rollup(scope: "all" | "afcat", source: PremiumMockSource): Rollup {
    const selected = raw.rollups.find(row => row.scope === scope && row.source === source);
    const row = selected?.latest;
    const attempts = row ? row.correct + row.incorrect : 0;
    return {
      submittedCount: selected?.count ?? 0,
      latest: row ? {
        title: row.title, exam: row.exam, completedAt: row.completed_at,
        accuracy: attempts ? Math.round(row.correct/attempts*100) : null,
        score: row.score, maxMarks: row.max_marks, href: reviewHref(row),
      } : null,
    };
  }
  const recent: LearnerMistake[] = raw.recent.map(row => ({
    questionId: `${row.engine}:${row.question_id}`, source: row.source,
    question: row.stem || "Review the original mock question",
    exam: row.exam, subject: row.subject, topic: row.topic,
    selectedOption: row.selected, correctOption: row.correct,
    attemptedAt: row.completed_at, timeTakenSeconds: row.seconds,
    understandHref: reviewHref(row), practiceHref: null, explanation: row.explanation,
  }));
  return {
    mistakes: {
      unresolved: raw.unresolved,
      practiceHref: null, // Private mock IDs must never enter PYQ drills.
      recent,
      groups: raw.groups.map(row => ({
        source: row.source, exam: row.exam, subject: row.subject, topic: row.topic,
        count: row.count, redrillHref: reviewHref(row),
      })),
    },
    premiumMocks: {
      full: rollup("all","full"), sectional: rollup("all","sectional"),
      afcat: { full: rollup("afcat","full"), sectional: rollup("afcat","sectional") },
    },
  };
}

export function attachPremiumMockInsights(existing: LearnerIntelligence, insights: MockInsights): LearnerIntelligence {
  const { mistakes: mocks, premiumMocks } = insights;
  const unresolved = existing.mistakes.unresolved + mocks.unresolved;
  const recent = [...existing.mistakes.recent, ...mocks.recent]
    .sort((a,b) => (Date.parse(b.attemptedAt || "") || 0) - (Date.parse(a.attemptedAt || "") || 0)
      || a.questionId.localeCompare(b.questionId)).slice(0,20);
  const groups = [...existing.mistakes.groups, ...mocks.groups]
    .sort((a,b) => b.count-a.count || a.topic.localeCompare(b.topic));
  const next = existing.nextBestMove;
  const nextBestMove = mocks.unresolved && next.type !== "resume_session" && next.type !== "review_mistakes"
    ? { type: "review_mistakes" as const, title: "Review your mock mistakes", reason: "Use the explanations to correct earlier errors before your next test.", href: "/dashboard/mistakes", basis: `${unresolved} unresolved in your Mistakes Vault` }
    : next.type === "review_mistakes" && mocks.unresolved
      ? { ...next, title: `Review ${recent.length} recent mistake${recent.length === 1 ? "" : "s"}`, basis: `${unresolved} unresolved in your Mistakes Vault` }
      : next;
  return {
    ...existing, premiumMocks, nextBestMove,
    mistakes: { ...existing.mistakes, unresolved, recent, groups },
  };
}
