const { test } = require("node:test");
const assert = require("node:assert/strict");
const createLoader = require("./test-support/load-ts.cjs");

const { deriveLearnerIntelligence } = createLoader()(
  "frontend/src/lib/learner-intelligence.ts"
);

const q = (id, exam, subject, topic, extra = {}) => ({
  id,
  question_id: id,
  exam,
  question: `Question ${id}`,
  final_opt: "B",
  taxonomy_subject: subject,
  taxonomy_topic: topic,
  production_eligible: true,
  student_release_status: "RELEASED",
  ...extra,
});

const a = (id, question_id, is_correct, attempted_at, selected_option = "A") => ({
  id,
  question_id,
  selected_option,
  is_correct,
  time_taken: 30,
  attempted_at,
});

const baseSession = {
  id: "session-1",
  title: "CDS Polity",
  mode: "instant",
  filters: {},
  question_ids: ["q1", "q2"],
  current_index: 1,
  is_completed: false,
  total_questions: 2,
  correct_count: 0,
  incorrect_count: 1,
  time_spent_seconds: 30,
  started_at: "2026-10-04T08:00:00Z",
  updated_at: "2026-10-04T08:10:00Z",
};

test("new learner receives deterministic starter action", () => {
  const data = deriveLearnerIntelligence({
    attempts: [],
    sessions: [],
    corpus: [q("q1", "CDS", "Polity", "Parliament")],
    targetExams: ["CDS"],
  });
  assert.equal(data.learnerState, "new");
  assert.equal(data.nextBestMove.type, "starter_practice");
  assert.equal(data.overview.attempts, 0);
  assert.equal(data.mistakes.unresolved, 0);
});

test("in-progress recent activity uses saved attempts before session counters finalize", () => {
  const data = deriveLearnerIntelligence({
    attempts: [
      { ...a("a1", "q1", true, "2026-10-04T08:05:00Z"), session_id: baseSession.id },
      { ...a("a2", "q2", false, "2026-10-04T08:06:00Z"), session_id: baseSession.id },
    ],
    sessions: [{ ...baseSession, correct_count: 0, incorrect_count: 0 }],
    corpus: [q("q1", "CDS", "Polity", "Parliament"), q("q2", "CDS", "Polity", "Parliament")],
    targetExams: ["CDS"],
  });
  assert.equal(data.recentActivity[0].correct, 1);
  assert.equal(data.recentActivity[0].incorrect, 1);
  assert.equal(data.recentActivity[0].isCompleted, false);
});

test("completed session activity falls back to durable session counters and exposes analysis", () => {
  const sessions = Array.from({ length: 5 }, (_, index) => ({
    ...baseSession,
    id: `session-${index + 1}`,
    title: index === 0 ? "Indian Drainage" : `Session ${index + 1}`,
    is_completed: true,
    correct_count: index === 0 ? 2 : 1,
    incorrect_count: index === 0 ? 2 : 0,
    updated_at: `2026-10-04T0${9 - index}:00:00Z`,
  }));
  const data = deriveLearnerIntelligence({
    attempts: [],
    sessions,
    corpus: [],
    targetExams: ["CAPF-AC"],
  });
  assert.equal(data.recentActivity.length, 5);
  assert.equal(data.recentActivity[0].title, "Indian Drainage");
  assert.equal(data.recentActivity[0].correct, 2);
  assert.equal(data.recentActivity[0].incorrect, 2);
  assert.match(data.recentActivity[0].analysisHref, /analysis=true/);
});

test("unfinished session has absolute recommendation priority", () => {
  const data = deriveLearnerIntelligence({
    attempts: [a("a1", "q1", false, "2026-10-04T08:05:00Z")],
    sessions: [baseSession],
    corpus: [q("q1", "CDS", "Polity", "Parliament")],
    targetExams: ["CDS"],
    now: Date.parse("2026-10-04T09:00:00Z"),
  });
  assert.equal(data.nextBestMove.type, "resume_session");
  assert.equal(data.activeSession.id, "session-1");
  assert.match(data.nextBestMove.href, /resume=true/);
});

test("resume recommendation stays compact for multi-subtopic sessions", () => {
  const data = deriveLearnerIntelligence({
    attempts: [],
    sessions: [{
      ...baseSession,
      title: "Science & Technology › Chemistry › Industrial, Materials & Applied Chemistry,Acids, Bases, pH & Commercial Inorganic Salts,Atomic Structure, Isotopes & Periodicity",
      total_questions: 92,
      current_index: 0,
      filters: {
        exams: ["CDS", "CAPF-AC"],
        subjects: ["Science & Technology"],
        topics: ["Chemistry"],
        subtopics: [
          "Industrial, Materials & Applied Chemistry",
          "Acids, Bases, pH & Commercial Inorganic Salts",
          "Atomic Structure, Isotopes & Periodicity",
        ],
      },
    }],
    corpus: [],
    targetExams: ["CDS"],
  });

  assert.equal(data.nextBestMove.title, "Resume Chemistry practice");
  assert.equal(data.nextBestMove.reason, "1 of 92 questions completed. 3 selected subtopics.");
  assert.ok(data.nextBestMove.title.length < 40);
});

test("a later correct answer resolves an earlier mistake", () => {
  const data = deriveLearnerIntelligence({
    attempts: [
      a("a2", "q1", true, "2026-10-04T09:00:00Z", "B"),
      a("a1", "q1", false, "2026-10-04T08:00:00Z"),
    ],
    sessions: [],
    corpus: [q("q1", "CDS", "Polity", "Parliament")],
    targetExams: ["CDS"],
  });
  assert.equal(data.overview.attempts, 2);
  assert.equal(data.overview.uniqueQuestionsSolved, 1);
  assert.equal(data.mistakes.unresolved, 0);
});

test("recent unresolved mistakes outrank weak-topic coaching", () => {
  const corpus = [
    q("q1", "CDS", "Polity", "Parliament"),
    q("q2", "CDS", "Polity", "Parliament"),
    q("q3", "CDS", "Polity", "Parliament"),
  ];
  const data = deriveLearnerIntelligence({
    attempts: [
      a("a1", "q1", false, "2026-10-04T08:00:00Z"),
      a("a2", "q2", false, "2026-10-04T08:01:00Z"),
      a("a3", "q3", true, "2026-10-04T08:02:00Z", "B"),
    ],
    sessions: [],
    corpus,
    targetExams: ["CDS"],
  });
  assert.equal(data.nextBestMove.type, "review_mistakes");
  assert.equal(data.mistakes.unresolved, 2);
  assert.match(data.mistakes.recent[0].understandHref, /^\/dashboard\/mistakes\//);
  assert.equal(data.needsAttention[0].attempts, 3);
});

test("weak areas require minimum evidence and combine weakness with corpus value", () => {
  const corpus = [];
  for (let i = 1; i <= 8; i += 1) corpus.push(q(`p${i}`, "CDS", "Polity", "Parliament"));
  for (let i = 1; i <= 2; i += 1) corpus.push(q(`h${i}`, "CDS", "History", "Ancient India"));

  const attempts = [
    a("1", "p1", false, "2026-10-04T01:00:00Z"),
    a("2", "p2", false, "2026-10-04T02:00:00Z"),
    a("3", "p3", true, "2026-10-04T03:00:00Z", "B"),
    a("4", "h1", false, "2026-10-04T04:00:00Z"),
  ];

  const data = deriveLearnerIntelligence({
    attempts,
    sessions: [],
    corpus,
    targetExams: ["CDS"],
  });

  assert.equal(data.needsAttention.length, 1);
  assert.equal(data.needsAttention[0].topic, "Parliament");
  assert.equal(data.needsAttention[0].corpusQuestions, 8);
  assert.equal(data.needsAttention[0].accuracy, 33);
});


test("score so far uses exam-aware negative marking rather than duplicating accuracy", () => {
  const data = deriveLearnerIntelligence({
    attempts: [
      a("a1", "q1", true, "2026-10-04T01:00:00Z", "B"),
      a("a2", "q2", false, "2026-10-04T02:00:00Z", "A"),
    ],
    sessions: [],
    corpus: [
      q("q1", "CDS", "Polity", "Parliament"),
      q("q2", "CDS", "Polity", "Parliament"),
    ],
    targetExams: ["CDS"],
  });

  assert.equal(data.overview.accuracy, 50);
  assert.equal(data.overview.scorePercent, 33.3);
});

test("lifetime metrics are not capped at the former 200-attempt window", () => {
  const corpus = [q("q1", "CDS", "Polity", "Parliament")];
  const attempts = Array.from({ length: 250 }, (_, index) =>
    a(
      `a${index}`,
      "q1",
      index % 2 === 0,
      new Date(Date.UTC(2026, 9, 1, 0, index)).toISOString(),
      index % 2 === 0 ? "B" : "A"
    )
  );

  const data = deriveLearnerIntelligence({
    attempts,
    sessions: [],
    corpus,
    targetExams: ["CDS"],
  });

  assert.equal(data.overview.attempts, 250);
  assert.equal(data.overview.uniqueQuestionsSolved, 1);
  assert.equal(data.overview.correct, 125);
  assert.equal(data.overview.accuracy, 50);
});


test("performance coach is rebuilt from durable completed full-paper sessions", () => {
  const corpus = [
    q("q1", "CDS", "Polity", "Parliament", { difficulty_category: "Easy" }),
    q("q2", "CDS", "Polity", "Parliament", { difficulty_category: "Moderate" }),
    q("q3", "CDS", "History", "Modern India", { difficulty_category: "Hard" }),
  ];
  const sessions = [
    {
      ...baseSession,
      id: "mock-1",
      title: "CDS Full Paper",
      mode: "full_paper",
      is_completed: true,
      total_questions: 3,
      correct_count: 1,
      incorrect_count: 2,
      updated_at: "2026-10-04T10:00:00Z",
      completed_at: "2026-10-04T10:00:00Z",
      question_ids: ["q1", "q2", "q3"],
    },
  ];
  const attempts = [
    { ...a("a1", "q1", false, "2026-10-04T09:00:00Z"), session_id: "mock-1" },
    { ...a("a2", "q2", true, "2026-10-04T09:01:00Z", "B"), session_id: "mock-1" },
    { ...a("a3", "q3", false, "2026-10-04T09:02:00Z"), session_id: "mock-1" },
  ];

  const data = deriveLearnerIntelligence({
    attempts,
    sessions,
    corpus,
    targetExams: ["CDS"],
  });

  assert.equal(data.performanceCoach.mocksCompleted, 1);
  assert.equal(data.performanceCoach.totalQuestionsAttempted, 3);
  assert.equal(data.performanceCoach.averageAccuracy, 33.3);
  assert.equal(data.performanceCoach.averageScore, 0.3);
  assert.equal(data.performanceCoach.totalRecoverableMarks, 1.11);
  assert.equal(data.performanceCoach.lastMockTitle, "CDS Full Paper");
  assert.equal(data.performanceCoach.weakAreas[0].topic, "Parliament");
});


test("saved-answer accuracy trend works without mocks and keeps five-answer windows across the display boundary", () => {
  const attempts = Array.from({ length: 24 }, (_, i) => a(`a${i}`, 'q1', i < 4, `2026-10-04T09:${String(i).padStart(2, '0')}:00Z`));
  const data = deriveLearnerIntelligence({ attempts: attempts.reverse(), sessions: [], corpus: [q('q1', 'CDS', 'Polity', 'Parliament')], targetExams: ['CDS'] });
  assert.equal(data.performanceCoach.mocksCompleted, 0);
  assert.equal(data.performanceCoach.averageAccuracy, 16.7);
  assert.equal(data.performanceCoach.recentAccuracies.length, 20);
  assert.equal(data.performanceCoach.recentAccuracies[0], 80);
  assert.equal(data.performanceCoach.recentAccuracies.at(-1), 0);
  assert.equal(data.performanceCoach.recentScores.length, 0);
});

test("empty sessions older than a day leave the activity list; recent ones stay", () => {
  const now = Date.parse("2026-10-06T08:00:00Z");
  const empty = { ...baseSession, current_index: 0, incorrect_count: 0, correct_count: 0 };
  const data = deriveLearnerIntelligence({
    attempts: [],
    sessions: [
      { ...empty, id: "stale", updated_at: "2026-10-04T08:00:00Z" },
      { ...empty, id: "fresh", updated_at: "2026-10-06T07:00:00Z" },
    ],
    corpus: [q("q1", "CDS", "Polity", "Parliament")],
    targetExams: ["CDS"],
    now,
  });
  assert.equal(data.recentActivity.map((s) => s.id).join(","), "fresh");
  assert.equal(data.hiddenEmptySessions, 1);
  assert.equal(data.activeSession.id, "fresh");
});

test("practice rhythm counts answer days and a streak that survives an empty today", () => {
  const now = Date.parse("2026-10-06T08:00:00Z");
  const data = deriveLearnerIntelligence({
    attempts: [
      a("a1", "q1", true, "2026-10-04T08:00:00Z"),
      a("a2", "q1", false, "2026-10-05T08:00:00Z"),
      a("a3", "q1", true, "2026-10-05T09:00:00Z"),
    ],
    sessions: [],
    corpus: [q("q1", "CDS", "Polity", "Parliament")],
    targetExams: ["CDS"],
    now,
  });
  assert.equal(data.rhythm.days.length, 28);
  assert.equal(data.rhythm.days.at(-1).date, "2026-10-06");
  assert.equal(data.rhythm.streak, 2);
  assert.equal(data.rhythm.activeDays, 2);
  assert.equal(data.rhythm.answersThisWeek, 3);
  assert.equal(data.subjects[0].subject, "Polity");
  assert.equal(data.subjects[0].accuracy, 67);
});

test("full papers report completed count, last/best net score and a newer unfinished attempt", () => {
  const corpus = [q("q1", "CDS", "Polity", "Parliament"), q("q2", "CDS", "History", "Modern India")];
  const fp = { exams: ["CDS"], years: [2024], cycles: ["II"] };
  const sessions = [
    { ...baseSession, id: "p1", mode: "full_paper", filters: fp, is_completed: true, question_ids: ["q1", "q2"], updated_at: "2026-10-01T10:00:00Z" },
    { ...baseSession, id: "p2", mode: "full_paper", filters: fp, is_completed: true, question_ids: ["q1", "q2"], updated_at: "2026-10-02T10:00:00Z" },
    { ...baseSession, id: "p3", mode: "full_paper", filters: fp, is_completed: false, current_index: 1, total_questions: 2, question_ids: ["q1", "q2"], updated_at: "2026-10-03T10:00:00Z" },
    { ...baseSession, id: "p4", mode: "full_paper", filters: { exams: ["CDS"], years: [2023], cycles: ["I"] }, is_completed: false, current_index: 0, correct_count: 0, incorrect_count: 0, updated_at: "2026-10-03T10:00:00Z" },
  ];
  const attempts = [
    { ...a("a1", "q1", true, "2026-10-01T09:00:00Z", "B"), session_id: "p1" },
    { ...a("a2", "q2", true, "2026-10-01T09:01:00Z", "B"), session_id: "p1" },
    { ...a("a3", "q1", false, "2026-10-02T09:00:00Z"), session_id: "p2" },
    { ...a("a4", "q2", true, "2026-10-02T09:01:00Z", "B"), session_id: "p2" },
    { ...a("a5", "q1", true, "2026-10-03T09:00:00Z", "B"), session_id: "p3" },
  ];
  const data = deriveLearnerIntelligence({ attempts, sessions, corpus, targetExams: ["CDS"] });
  const paper = data.fullPapers["CDS|2024|II|"];
  assert.equal(paper.completed, 2);
  assert.ok(paper.bestScore > paper.lastScore);
  assert.match(paper.lastAnalysisHref, /full-paper\?.*session_id=p2/);
  assert.equal(paper.inProgress.answered, 1);
  assert.match(paper.inProgress.resumeHref, /session_id=p3/);
  // Opened but never answered: no status worth showing.
  assert.equal(data.fullPapers["CDS|2023|I|"].inProgress, null);
});

// Paid mocks use separate engines and a private SQL projection; exercise them in the same CI check.
require("./test-learner-mock-insights.cjs");
