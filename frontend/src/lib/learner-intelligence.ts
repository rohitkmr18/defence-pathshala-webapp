import type { PremiumMockPerformance, PremiumMockSource } from "./mock/learner-insights";
import { buildPracticeUrl } from "./question-filters";
import { activeDaySet, istDay, summarizeStreak } from "./streak";
import { getScoringRules } from "./examScoring";
import { parseSeparatePaperTab } from "./exam-registry";

export type LearnerState = "new" | "early" | "established";
export type NextBestMoveType =
  | "resume_session"
  | "review_mistakes"
  | "practice_weak_topic"
  | "starter_practice"
  | "explore";

export interface LearnerAttempt {
  id: string;
  question_id: string;
  selected_option: string;
  is_correct: boolean;
  time_taken: number | null;
  attempted_at: string | null;
  session_id?: string | null;
  mode?: string | null;
}

export interface LearnerSession {
  id: string;
  title: string;
  mode: string;
  filters?: Record<string, unknown> | null;
  question_ids?: string[] | null;
  current_index: number;
  is_completed: boolean;
  total_questions: number;
  correct_count: number;
  incorrect_count: number;
  time_spent_seconds: number;
  started_at: string;
  updated_at: string;
  completed_at?: string | null;
}

export interface LearnerQuestionMeta {
  id: string;
  question_id?: string;
  exam: string;
  paper?: string | null;
  question?: string | null;
  final_opt?: string | null;
  taxonomy_subject?: string | null;
  taxonomy_topic?: string | null;
  taxonomy_concept?: string | null;
  subject?: string | null;
  topic?: string | null;
  difficulty_category?: string | null;
  production_eligible?: boolean | null;
  intelligence_eligible?: boolean | null;
  student_release_status?: string | null;
}

export interface AttentionArea {
  exam: string;
  subject: string;
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number;
  corpusQuestions: number;
  score: number;
  href: string;
}

export interface LearnerMistake {
  questionId: string;
  question: string;
  exam: string;
  subject: string;
  topic: string;
  selectedOption: string;
  correctOption: string | null;
  attemptedAt: string | null;
  timeTakenSeconds: number | null;
  understandHref: string;
  practiceHref: string | null;
  source?: PremiumMockSource;
  explanation?: string | null;
}

export interface LearnerIntelligence {
  learnerState: LearnerState;
  overview: {
    attempts: number;
    uniqueQuestionsSolved: number;
    correct: number;
    incorrect: number;
    accuracy: number;
    scorePercent: number;
    practiceTimeSeconds: number;
    completedSessions: number;
  };
  activeSession: null | {
    id: string;
    title: string;
    mode: string;
    completedQuestions: number;
    totalQuestions: number;
    updatedAt: string;
    resumeHref: string;
  };
  premiumMocks?: PremiumMockPerformance;
  mistakes: {
    unresolved: number;
    recent: LearnerMistake[];
    practiceHref: string | null;
    /** Every unresolved mistake grouped by subject and topic, largest first, each with a re-drill link. */
    groups: Array<{ exam: string; subject: string; topic: string; count: number; redrillHref: string; source?: PremiumMockSource }>;
  };
  needsAttention: AttentionArea[];
  performanceCoach: {
    mocksCompleted: number;
    totalQuestionsAttempted: number;
    averageScore: number;
    averageAccuracy: number;
    totalRecoverableMarks: number;
    lastMockTitle: string;
    weakAreas: Array<{ topic: string; count: number }>;
    recentScores: number[];
    recentAccuracies: number[];
    trendDirection: "up" | "down" | "flat";
  };
  recentActivity: Array<{
    id: string;
    title: string;
    mode: string;
    isCompleted: boolean;
    updatedAt: string;
    correct: number;
    incorrect: number;
    answered: number;
    totalQuestions: number;
    analysisHref: string | null;
    resumeHref: string | null;
  }>;
  /** In-progress sessions with no answers, untouched for 24 hours, are left out of recentActivity. */
  hiddenEmptySessions: number;
  rhythm: {
    /** Oldest first, one entry per IST calendar day for the last 28 days. `active`: any activity in the app that day. */
    days: Array<{ date: string; answers: number; active: boolean }>;
    /** Consecutive active IST days ending today (or yesterday, before today's first visit), uncapped. */
    streak: number;
    longestStreak: number;
    activeToday: boolean;
    activeDays: number;
    answersThisWeek: number;
  };
  subjects: Array<{ exam: string; subject: string; attempts: number; accuracy: number; href: string }>;
  /** Status of every full paper the learner has opened, keyed by fullPaperKey(). */
  fullPapers: Record<string, {
    /** Completed attempts of this paper. */
    completed: number;
    /** Net marks of the latest completed attempt (negatives applied). */
    lastScore: number | null;
    bestScore: number | null;
    lastAnalysisHref: string | null;
    /** An unfinished attempt newer than the last completed one. */
    inProgress: null | { answered: number; total: number; resumeHref: string };
  }>;
  nextBestMove: {
    type: NextBestMoveType;
    title: string;
    reason: string;
    href: string;
    /** What the recommendation is based on, shown next to it. */
    basis: string;
  };
}

/** Where a completed session's analysis opens; full papers reopen in the full-paper view. */
function analysisHrefFor(s: LearnerSession): string | null {
  if (!s.is_completed) return null;
  return (() => {
            if (s.mode !== "full_paper") {
              return `/dashboard/practice/session?analysis=true&session_id=${encodeURIComponent(s.id)}&returnTo=%2Fdashboard&origin=dashboard`;
            }
            const params = new URLSearchParams({
              analysis: "true",
              session_id: s.id,
              returnTo: "/dashboard",
              origin: "dashboard",
            });
            const filters = s.filters || {};
            const exams = Array.isArray(filters.exams) ? filters.exams : [];
            const years = Array.isArray(filters.years) ? filters.years : [];
            const cycles = Array.isArray(filters.cycles) ? filters.cycles : [];
            if (exams[0]) params.set("exam", String(exams[0]));
            if (years[0]) params.set("year", String(years[0]));
            if (cycles[0]) params.set("cycle", String(cycles[0]));
            const fullPaperTab = parseSeparatePaperTab(filters.paper);
            if (fullPaperTab) params.set("paper", fullPaperTab);
            return `/dashboard/practice/full-paper?${params.toString()}`;
          })();
}

/** Identity of a full paper: exam, year, cycle and paper tab ("" when absent). Matches FullPaperDefinition. */
export function fullPaperKey(p: { exam: string; year: number | string; cycle?: string | null; paperTab?: string | null }): string {
  return [p.exam, String(p.year), p.cycle || "", p.paperTab || ""].join("|");
}

function fullPaperKeyOf(s: LearnerSession): string | null {
  const f = s.filters || {};
  const first = (k: string) => (Array.isArray(f[k]) ? (f[k] as unknown[])[0] : undefined);
  const exam = first("exams");
  const year = first("years");
  if (!exam || !year) return null;
  const cycle = first("cycles");
  return fullPaperKey({ exam: String(exam), year: String(year), cycle: cycle ? String(cycle) : "", paperTab: parseSeparatePaperTab(f.paper) ?? "" });
}

const pct = (correct: number, total: number) =>
  total > 0 ? Math.round((correct / total) * 100) : 0;

function released(meta: LearnerQuestionMeta) {
  return meta.production_eligible !== false && meta.student_release_status !== "WITHHELD";
}

function subjectOf(meta?: LearnerQuestionMeta) {
  return meta?.taxonomy_subject || meta?.subject || "Other";
}

function topicOf(meta?: LearnerQuestionMeta) {
  return meta?.taxonomy_topic || meta?.topic || "Other";
}

function firstFilterValue(
  filters: Record<string, unknown> | null | undefined,
  key: string
): string | null {
  const value = filters?.[key];
  if (!Array.isArray(value)) return null;
  const first = value.find((item) => typeof item === "string" && item.trim());
  return typeof first === "string" ? first.trim() : null;
}

function compactResumeTitle(session: LearnerSession): string {
  const topic = firstFilterValue(session.filters, "topics");
  if (topic) return `Resume ${topic} practice`;

  const subject = firstFilterValue(session.filters, "subjects");
  if (subject) return `Resume ${subject} practice`;

  const exam = firstFilterValue(session.filters, "exams");
  if (exam) return `Resume ${exam} practice`;

  const compact = session.title
    .split("›")
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join(" › ");

  return compact ? `Resume ${compact}` : "Resume practice";
}

function compactResumeReason(session: LearnerSession, completedQuestions: number): string {
  const subtopics = session.filters?.subtopics;
  const selectedSubtopics = Array.isArray(subtopics)
    ? subtopics.filter((item): item is string => typeof item === "string" && Boolean(item.trim()))
    : [];

  const progress = `${completedQuestions} of ${session.total_questions} questions completed.`;
  if (selectedSubtopics.length > 1) {
    return `${progress} ${selectedSubtopics.length} selected subtopics.`;
  }

  const subject = firstFilterValue(session.filters, "subjects");
  return subject ? `${progress} ${subject}.` : progress;
}

function latestAttemptsByQuestion(attempts: LearnerAttempt[]) {
  const sorted = [...attempts].sort((a, b) =>
    String(b.attempted_at || "").localeCompare(String(a.attempted_at || ""))
  );
  const latest = new Map<string, LearnerAttempt>();
  for (const attempt of sorted) {
    if (!latest.has(attempt.question_id)) latest.set(attempt.question_id, attempt);
  }
  return latest;
}

export function deriveLearnerIntelligence(input: {
  attempts: LearnerAttempt[];
  sessions: LearnerSession[];
  corpus: LearnerQuestionMeta[];
  targetExams?: string[];
  /** Clock for session hygiene and the practice rhythm; defaults to now. */
  now?: number;
  /** Every activity timestamp or IST day (YYYY-MM-DD) across the whole app, for the streak. Defaults to these attempts. */
  activity?: Iterable<string | number | null | undefined>;
}): LearnerIntelligence {
  const { attempts, sessions, corpus } = input;
  const targetExams = (input.targetExams || []).filter(Boolean);
  const metaById = new Map(corpus.filter(released).map((q) => [q.id, q]));
  const uniqueQuestionsSolved = new Set(attempts.map((a) => a.question_id)).size;
  const correct = attempts.filter((a) => a.is_correct).length;
  const incorrect = attempts.length - correct;

  let earnedMarks = 0;
  let possibleMarks = 0;
  for (const attempt of attempts) {
    const meta = metaById.get(attempt.question_id);
    if (!meta) continue;
    const rules = getScoringRules(meta.exam || targetExams[0] || "CDS", meta.paper ?? null);
    possibleMarks += rules.correctMarks;
    earnedMarks += attempt.is_correct ? rules.correctMarks : -rules.penaltyMarks;
  }
  const scorePercent = possibleMarks > 0
    ? Math.round((earnedMarks / possibleMarks) * 1000) / 10
    : 0;

  const practiceTimeSeconds = attempts.reduce(
    (sum, a) => sum + Math.max(0, Number(a.time_taken || 0)),
    0
  );
  const completedSessions = sessions.filter((s) => s.is_completed).length;
  const learnerState: LearnerState =
    attempts.length === 0 ? "new" : attempts.length < 20 ? "early" : "established";

  const attemptsBySession = new Map<string, LearnerAttempt[]>();
  for (const attempt of attempts) {
    if (!attempt.session_id) continue;
    const rows = attemptsBySession.get(attempt.session_id) || [];
    rows.push(attempt);
    attemptsBySession.set(attempt.session_id, rows);
  }

  const now = input.now ?? Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const answeredIn = (s: LearnerSession) => Math.max(
    (attemptsBySession.get(s.id) || []).length,
    Number(s.current_index || 0),
    Number(s.correct_count || 0) + Number(s.incorrect_count || 0),
  );
  const ageMs = (s: LearnerSession) => now - (Date.parse(s.updated_at) || now);
  /** An opened-but-never-answered session stops cluttering the dashboard after a day. */
  const isStaleEmpty = (s: LearnerSession) => !s.is_completed && answeredIn(s) === 0 && ageMs(s) > DAY;
  const visibleSessions = sessions.filter((s) => !isStaleEmpty(s));

  const active = [...visibleSessions]
    .filter((s) => !s.is_completed)
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))[0] || null;

  const activeSession = active
    ? {
        id: active.id,
        title: active.title,
        mode: active.mode,
        completedQuestions: Math.max(
          active.current_index,
          active.correct_count + active.incorrect_count
        ),
        totalQuestions: active.total_questions,
        updatedAt: active.updated_at,
        resumeHref:
          `/dashboard/practice/session?resume=true&session_id=${encodeURIComponent(active.id)}&returnTo=%2Fdashboard&origin=dashboard`,
      }
    : null;

  const latest = latestAttemptsByQuestion(attempts);
  const unresolved = [...latest.values()]
    .filter((a) => !a.is_correct && metaById.has(a.question_id))
    .sort((a, b) => String(b.attempted_at || "").localeCompare(String(a.attempted_at || "")));

  const recentMistakes: LearnerMistake[] = unresolved.slice(0, 20).map((a) => {
    const meta = metaById.get(a.question_id)!;
    const exam = meta.exam || "Exam";
    const subject = subjectOf(meta);
    const topic = topicOf(meta);
    return {
      questionId: a.question_id,
      question: meta.question || "Review this PYQ",
      exam,
      subject,
      topic,
      selectedOption: a.selected_option,
      correctOption: meta.final_opt || null,
      attemptedAt: a.attempted_at,
      timeTakenSeconds: a.time_taken,
      understandHref: `/dashboard/mistakes/${encodeURIComponent(a.question_id)}`,
      practiceHref: buildPracticeUrl({
        exams: [exam],
        subjects: [subject],
        topics: [topic],
        limit: 10,
        origin: "mistakes",
        returnTo: "/dashboard/mistakes",
      }),
    };
  });

  const unresolvedIds = unresolved.map((a) => a.question_id);
  const mistakePracticeHref = unresolvedIds.length
    ? `/dashboard/practice/session?ids=${unresolvedIds.slice(0, 50).map(encodeURIComponent).join(",")}&returnTo=%2Fdashboard%2Fmistakes&origin=mistakes`
    : null;

  const mistakeGroupMap = new Map<string, { exam: string; subject: string; topic: string; ids: string[] }>();
  for (const attempt of unresolved) {
    const meta = metaById.get(attempt.question_id)!;
    const exam = meta.exam || "Exam";
    const key = `${exam}|||${subjectOf(meta)}|||${topicOf(meta)}`;
    const group = mistakeGroupMap.get(key) || { exam, subject: subjectOf(meta), topic: topicOf(meta), ids: [] };
    group.ids.push(attempt.question_id);
    mistakeGroupMap.set(key, group);
  }
  const mistakeGroups = [...mistakeGroupMap.values()]
    .sort((x, y) => y.ids.length - x.ids.length || x.topic.localeCompare(y.topic))
    .map((group) => ({
      exam: group.exam,
      subject: group.subject,
      topic: group.topic,
      count: group.ids.length,
      redrillHref: `/dashboard/practice/session?ids=${group.ids.slice(0, 50).map(encodeURIComponent).join(",")}&returnTo=%2Fdashboard%2Fmistakes&origin=mistakes`,
    }));

  const corpusFrequency = new Map<string, number>();
  for (const q of corpus.filter(released)) {
    if (targetExams.length && !targetExams.includes(q.exam)) continue;
    const key = `${q.exam}||| ${subjectOf(q)}||| ${topicOf(q)}`;
    corpusFrequency.set(key, (corpusFrequency.get(key) || 0) + 1);
  }

  const performance = new Map<string, { exam: string; subject: string; topic: string; attempts: number; correct: number }>();
  for (const attempt of attempts) {
    const meta = metaById.get(attempt.question_id);
    if (!meta) continue;
    const exam = meta.exam || "Exam";
    if (targetExams.length && !targetExams.includes(exam)) continue;
    const subject = subjectOf(meta);
    const topic = topicOf(meta);
    const key = `${exam}||| ${subject}||| ${topic}`;
    const row = performance.get(key) || { exam, subject, topic, attempts: 0, correct: 0 };
    row.attempts += 1;
    if (attempt.is_correct) row.correct += 1;
    performance.set(key, row);
  }

  const maxCorpus = Math.max(1, ...corpusFrequency.values());
  const needsAttention: AttentionArea[] = [...performance.entries()]
    .filter(([, row]) => row.attempts >= 3)
    .map(([key, row]) => {
      const accuracy = pct(row.correct, row.attempts);
      const corpusQuestions = corpusFrequency.get(key) || 0;
      const evidence = Math.min(1, row.attempts / 10);
      const weakness = 1 - accuracy / 100;
      const value = corpusQuestions / maxCorpus;
      const score = Math.round((weakness * 0.55 + value * 0.3 + evidence * 0.15) * 1000) / 10;
      return {
        ...row,
        accuracy,
        corpusQuestions,
        score,
        href: buildPracticeUrl({
          exams: [row.exam],
          subjects: [row.subject],
          topics: [row.topic],
          limit: 10,
          origin: "dashboard",
          returnTo: "/dashboard",
        }),
      };
    })
    .sort((a, b) => b.score - a.score || b.attempts - a.attempts)
    .slice(0, 3);

  const fullPaperSessions = [...sessions]
    .filter((session) => session.is_completed && session.mode === "full_paper")
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));

  const fullPaperMetrics = fullPaperSessions.map((session) => {
    const sessionAttempts = attemptsBySession.get(session.id) || [];
    const firstQuestionId =
      sessionAttempts[0]?.question_id || session.question_ids?.[0] || "";
    const exam =
      metaById.get(firstQuestionId)?.exam || targetExams[0] || "CAPF-AC";
    const rules = getScoringRules(exam, metaById.get(firstQuestionId)?.paper ?? null);
    const sessionCorrect = sessionAttempts.filter((attempt) => attempt.is_correct).length;
    const sessionIncorrect = sessionAttempts.length - sessionCorrect;
    const easyModerateMisses = sessionAttempts.filter((attempt) => {
      if (attempt.is_correct) return false;
      const raw = metaById.get(attempt.question_id)?.difficulty_category?.trim() || "Moderate";
      const normalized = raw.toLowerCase() === "medium" ? "Moderate" : raw;
      return normalized === "Easy" || normalized === "Moderate";
    }).length;

    return {
      title: session.title,
      accuracy: pct(sessionCorrect, sessionAttempts.length),
      netScore: Math.max(
        0,
        Math.round(
          (sessionCorrect * rules.correctMarks -
            sessionIncorrect * rules.penaltyMarks) *
            100
        ) / 100
      ),
      attempted: sessionAttempts.length,
      recoverableMarks:
        Math.round(easyModerateMisses * rules.recoverableSwingPerQuestion * 100) /
        100,
    };
  });

  const mockWeakTopics = new Map<string, number>();
  for (const session of fullPaperSessions) {
    for (const attempt of attemptsBySession.get(session.id) || []) {
      if (attempt.is_correct) continue;
      const meta = metaById.get(attempt.question_id);
      if (!meta) continue;
      const topic = topicOf(meta);
      mockWeakTopics.set(topic, (mockWeakTopics.get(topic) || 0) + 1);
    }
  }

  const recentScores = fullPaperMetrics
    .slice(0, 7)
    .reverse()
    .map((metric) => metric.netScore);

  const chronologicalAttempts = [...attempts].sort((a, b) =>
    String(a.attempted_at || "").localeCompare(String(b.attempted_at || ""))
  );
  const recentAttemptWindow = chronologicalAttempts.slice(-20);
  const recentAccuracies = recentAttemptWindow.map((_, index) => {
    const position = chronologicalAttempts.length - recentAttemptWindow.length + index;
    const rolling = chronologicalAttempts.slice(Math.max(0, position - 4), position + 1);
    return pct(
      rolling.filter((attempt) => attempt.is_correct).length,
      rolling.length
    );
  });
  let trendDirection: "up" | "down" | "flat" = "flat";
  if (recentAccuracies.length >= 2) {
    const latestAccuracy = recentAccuracies[recentAccuracies.length - 1];
    const previousAccuracy = recentAccuracies[recentAccuracies.length - 2];
    if (latestAccuracy > previousAccuracy + 2) trendDirection = "up";
    else if (latestAccuracy < previousAccuracy - 2) trendDirection = "down";
  }

  const performanceCoach = {
    mocksCompleted: fullPaperMetrics.length,
    totalQuestionsAttempted: fullPaperMetrics.reduce(
      (sum, metric) => sum + metric.attempted,
      0
    ),
    averageScore: fullPaperMetrics.length
      ? Math.round(
          (fullPaperMetrics.reduce((sum, metric) => sum + metric.netScore, 0) /
            fullPaperMetrics.length) *
            10
        ) / 10
      : 0,
    averageAccuracy: attempts.length
      ? Math.round((correct / attempts.length) * 1000) / 10
      : 0,
    totalRecoverableMarks: fullPaperMetrics[0]?.recoverableMarks || 0,
    lastMockTitle: fullPaperMetrics[0]?.title || "None",
    weakAreas: [...mockWeakTopics.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topic, count]) => ({ topic, count })),
    recentScores,
    recentAccuracies,
    trendDirection,
  };

  const recentActivity = [...visibleSessions]
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))
    .map((s) => {
      const savedAttempts = attemptsBySession.get(s.id) || [];
      const attemptCorrect = savedAttempts.filter((attempt) => attempt.is_correct).length;
      const attemptIncorrect = savedAttempts.filter((attempt) => !attempt.is_correct).length;
      const correct = savedAttempts.length ? attemptCorrect : Math.max(0, Number(s.correct_count || 0));
      const incorrect = savedAttempts.length ? attemptIncorrect : Math.max(0, Number(s.incorrect_count || 0));
      const analysisHref = analysisHrefFor(s);
      return {
        id: s.id,
        title: s.title,
        mode: s.mode,
        isCompleted: s.is_completed,
        updatedAt: s.updated_at,
        correct,
        incorrect,
        answered: answeredIn(s),
        totalQuestions: Number(s.total_questions || 0),
        analysisHref,
        resumeHref: s.is_completed
          ? null
          : `/dashboard/practice/session?resume=true&session_id=${encodeURIComponent(s.id)}&returnTo=%2Fdashboard&origin=dashboard`,
      };
    });

  // Full papers: one status per paper, from every full-paper session (hidden or not).
  const fullPapers: LearnerIntelligence["fullPapers"] = {};
  for (const s of [...sessions].sort((a, b) => String(a.updated_at).localeCompare(String(b.updated_at)))) {
    if (s.mode !== "full_paper") continue;
    const key = fullPaperKeyOf(s);
    if (!key) continue;
    const entry = (fullPapers[key] ??= { completed: 0, lastScore: null, bestScore: null, lastAnalysisHref: null, inProgress: null });
    if (s.is_completed) {
      const done = attemptsBySession.get(s.id) || [];
      const meta = metaById.get(done[0]?.question_id || s.question_ids?.[0] || "");
      const rules = getScoringRules(meta?.exam || key.split("|")[0], meta?.paper ?? null);
      const right = done.length ? done.filter((a) => a.is_correct).length : Number(s.correct_count || 0);
      const wrong = done.length ? done.length - right : Number(s.incorrect_count || 0);
      const score = Math.round((right * rules.correctMarks - wrong * rules.penaltyMarks) * 100) / 100;
      entry.completed += 1;
      entry.lastScore = score;
      entry.bestScore = entry.bestScore === null ? score : Math.max(entry.bestScore, score);
      entry.lastAnalysisHref = analysisHrefFor(s);
      entry.inProgress = null;
    } else if (answeredIn(s) > 0) {
      entry.inProgress = {
        answered: answeredIn(s),
        total: Number(s.total_questions || 0),
        resumeHref: `/dashboard/practice/session?resume=true&session_id=${encodeURIComponent(s.id)}&returnTo=%2Fdashboard%2Fpractice%3Fmode%3Dfull_paper&origin=practice`,
      };
    }
  }

  // Practice rhythm: answers per IST day over the last 28 days (this paper tab). The streak and active days
  // come from every trace of the learner across the app (all papers, mocks, sessions, visits) when given.
  const perDay = new Map<string, number>();
  for (const attempt of attempts) {
    const t = Date.parse(attempt.attempted_at || "");
    if (!Number.isFinite(t)) continue;
    const day = istDay(t);
    perDay.set(day, (perDay.get(day) || 0) + 1);
  }
  const streakSummary = summarizeStreak(
    activeDaySet(input.activity ?? attempts.map((a) => a.attempted_at)),
    now,
  );
  const days = streakSummary.last28.map(({ date, active }) => ({
    date,
    answers: perDay.get(date) || 0,
    active: active || perDay.has(date),
  }));
  const rhythm = {
    days,
    streak: streakSummary.current,
    longestStreak: streakSummary.longest,
    activeToday: streakSummary.activeToday,
    activeDays: days.filter((d) => d.active).length,
    answersThisWeek: days.slice(-7).reduce((sum, d) => sum + d.answers, 0),
  };

  const subjectRows = new Map<string, { exam: string; subject: string; attempts: number; correct: number }>();
  for (const attempt of attempts) {
    const meta = metaById.get(attempt.question_id);
    if (!meta) continue;
    const exam = meta.exam || "Exam";
    const subject = subjectOf(meta);
    const key = `${exam}|||${subject}`;
    const row = subjectRows.get(key) || { exam, subject, attempts: 0, correct: 0 };
    row.attempts += 1;
    if (attempt.is_correct) row.correct += 1;
    subjectRows.set(key, row);
  }
  const subjects = [...subjectRows.values()]
    .sort((a, b) => b.attempts - a.attempts)
    .slice(0, 6)
    .map((row) => ({
      exam: row.exam,
      subject: row.subject,
      attempts: row.attempts,
      accuracy: pct(row.correct, row.attempts),
      href: buildPracticeUrl({ exams: [row.exam], subjects: [row.subject], limit: 10, origin: "dashboard", returnTo: "/dashboard" }),
    }));

  // One recommendation, in order: unfinished work you were just doing, your weakest high-yield topic,
  // any other open session, then a first set for your target exam.
  const answeredActive = active ? answeredIn(active) : 0;
  const freshResume = Boolean(activeSession && active && answeredActive > 0 && ageMs(active) <= 3 * DAY);
  let nextBestMove: LearnerIntelligence["nextBestMove"];
  if (freshResume && activeSession && active) {
    nextBestMove = {
      type: "resume_session",
      title: compactResumeTitle(active),
      reason: compactResumeReason(active, activeSession.completedQuestions),
      href: activeSession.resumeHref,
      basis: `${answeredActive} of ${active.total_questions} answered`,
    };
  } else if (recentMistakes.length) {
    nextBestMove = {
      type: "review_mistakes",
      title: `Review ${Math.min(unresolved.length, 20)} recent mistake${unresolved.length === 1 ? "" : "s"}`,
      reason: "Fix unresolved errors before adding more new questions.",
      href: "/dashboard/mistakes",
      basis: `${unresolved.length} unresolved in your Mistakes Vault`,
    };
  } else if (needsAttention.length) {
    const area = needsAttention[0];
    nextBestMove = {
      type: "practice_weak_topic",
      title: `Strengthen ${area.topic}`,
      reason: `${area.accuracy}% accuracy across ${area.attempts} attempts · ${area.corpusQuestions} relevant PYQs in the corpus.`,
      href: area.href,
      basis: `Based on ${area.attempts} answers in ${area.subject}`,
    };
  } else if (activeSession && active) {
    nextBestMove = {
      type: "resume_session",
      title: compactResumeTitle(active),
      reason: compactResumeReason(active, activeSession.completedQuestions),
      href: activeSession.resumeHref,
      basis: `${answeredActive} of ${active.total_questions} answered`,
    };
  } else if (targetExams.length) {
    const exam = targetExams[0];
    nextBestMove = {
      type: "starter_practice",
      title: `Start ${exam} practice`,
      reason: "Ten PYQs give DP enough evidence to start ranking your weak areas.",
      href: buildPracticeUrl({ exams: [exam], limit: 10, origin: "dashboard", returnTo: "/dashboard" }),
      basis: `Your target exam: ${exam}`,
    };
  } else {
    nextBestMove = {
      type: "explore",
      title: "Explore PYQ intelligence",
      reason: "Choose an exam and topic to create your first evidence-backed practice set.",
      href: "/dashboard/question-bank",
      basis: "No target exam set yet",
    };
  }

  return {
    learnerState,
    overview: {
      attempts: attempts.length,
      uniqueQuestionsSolved,
      correct,
      incorrect,
      accuracy: pct(correct, attempts.length),
      scorePercent,
      practiceTimeSeconds,
      completedSessions,
    },
    activeSession,
    mistakes: {
      unresolved: unresolved.length,
      recent: recentMistakes,
      practiceHref: mistakePracticeHref,
      groups: mistakeGroups,
    },
    needsAttention,
    performanceCoach,
    recentActivity,
    hiddenEmptySessions: sessions.length - visibleSessions.length,
    rhythm,
    subjects,
    fullPapers,
    nextBestMove,
  };
}
