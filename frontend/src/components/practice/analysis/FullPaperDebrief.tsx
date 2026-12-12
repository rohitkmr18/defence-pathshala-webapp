"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import type { PracticeQuestion, OptionKey } from "@/lib/practice-types";
import { computeAnalysisMetrics } from "@/lib/analysis/computeAnalysisMetrics";
import { saveCompletedMock } from "@/lib/mockHistory";
import MockDebriefHero from "./MockDebriefHero";
import { ContextualSectionalOffer } from "@/components/mock/ContextualMockOffers";
import NextBestMoveCard from "./NextBestMoveCard";
import RecoverableMarksCard from "./RecoverableMarksCard";
import { ScoreStoryCard, SubjectLedgerCard } from "@/components/mock/MockDebrief";
import { scoreStory, strategyVerdict, subjectLedger, type DebriefRow } from "@/lib/mock/debrief";
import TopicHeatmapCard from "./TopicHeatmapCard";
import DifficultyBreakdownCard from "./DifficultyBreakdownCard";
import MistakePatternsCard from "./MistakePatternsCard";
import TimeManagementCard from "./TimeManagementCard";
import RecoveryPlanCard from "./RecoveryPlanCard";
import QuestionCard from "@/components/practice/player/QuestionCard";
import AnswerReveal from "@/components/practice/player/AnswerReveal";
import { getCorrectKey } from "@/lib/practice-types";
import { Eye, X } from "lucide-react";

interface FullPaperDebriefProps {
  questions: PracticeQuestion[];
  answers: Record<string, OptionKey>;
  examTitle: string;
  totalTimeSpentSeconds: number;
  onRetake: () => void;
}

export default function FullPaperDebrief({
  questions,
  answers,
  examTitle,
  totalTimeSpentSeconds,
  onRetake,
}: FullPaperDebriefProps) {
  const examName = questions[0]?.exam || examTitle;
  const metrics = computeAnalysisMetrics(questions, answers, totalTimeSpentSeconds, examName, true);
  const savedRef = useRef(false);
  const weak = metrics.nextBestMove;
  // Filtered PYQs can mix exams. Tie the offer to an actual question in the identified weak area.
  const weakQuestion = weak && weak.recoverableMarks > 0
    ? questions.find(q => q.subject === weak.subject && q.topic === weak.topic && answers[q.id] && answers[q.id] !== getCorrectKey(q))
    : undefined;

  useEffect(() => {
    if (savedRef.current) return;
    savedRef.current = true;
    saveCompletedMock({
      examTitle,
      exam: questions[0]?.exam || "Mock",
      netScore: metrics.netScore,
      maxMarks: metrics.maxMarks,
      accuracyRate: metrics.accuracyRate,
      attemptRate: metrics.attemptRate,
      correct: metrics.correct,
      incorrect: metrics.incorrect,
      skipped: metrics.skipped,
      total: metrics.total,
      durationSeconds: totalTimeSpentSeconds,
      weakTopics: metrics.recoverableTopics.slice(0, 5).map((t) => t.topic),
      recoverableMarks: metrics.totalRecoverableMarks,
    });
  }, [examTitle, metrics, questions, totalTimeSpentSeconds]);

  const [showSolutions, setShowSolutions] = useState(false);
  const [solutionFilter, setSolutionFilter] = useState<"all" | "incorrect" | "correct" | "unattempted">("all");
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);
  const solutionsRef = useRef<HTMLDivElement>(null);

  // Score story and subject ledger, from the same answers on this paper's marking rule.
  const rule = metrics.scoringRule;
  const debriefRows = useMemo<DebriefRow[]>(() => questions.map((q) => {
    const selected = answers[q.id];
    const outcome = !selected ? "UNANSWERED" : selected === getCorrectKey(q) ? "CORRECT" : "INCORRECT";
    return { position: q.q_num, subject: q.subject || "Other", outcome, marks: outcome === "CORRECT" ? rule.correctMarks : outcome === "INCORRECT" ? -rule.penaltyMarks : 0 };
  }), [questions, answers, rule]);
  const marking = useMemo(() => ({ correctPoints: rule.correctMarks, wrongPoints: rule.penaltyMarks, pointsDivisor: 1 }), [rule]);
  const story = useMemo(() => scoreStory(debriefRows, marking), [debriefRows, marking]);
  const verdict = useMemo(() => strategyVerdict(story), [story]);
  const ledger = useMemo(() => subjectLedger(debriefRows, marking), [debriefRows, marking]);
  const reviewSubject = (subject: string, what: "INCORRECT" | "UNANSWERED") => {
    setSubjectFilter(subject);
    setSolutionFilter(what === "INCORRECT" ? "incorrect" : "unattempted");
    setShowSolutions(true);
    window.setTimeout(() => solutionsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const filteredQuestions = questions.filter((q) => {
    const selected = answers[q.id];
    const correctKey = getCorrectKey(q);

    if (subjectFilter && (q.subject || "Other") !== subjectFilter) return false;
    if (solutionFilter === "correct") return selected && selected === correctKey;
    if (solutionFilter === "incorrect") return selected && selected !== correctKey;
    if (solutionFilter === "unattempted") return !selected;
    return true;
  });

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16 animate-in fade-in duration-300">
      {/* 1. Hero Scorecard */}
      <MockDebriefHero
        metrics={metrics}
        examTitle={examTitle}
        onRetake={onRetake}
        isFiltered={false}
      />

      {/* Score story: earned → negatives → net, strategy verdict, what-ifs */}
      <ScoreStoryCard id="paper-story" story={story} verdict={verdict} recoverable={metrics.totalRecoverableMarks} />

      {/* Subject ledger with a route into each subject's mistakes */}
      <SubjectLedgerCard id="paper-subjects" rows={ledger} onReview={reviewSubject} />

      {/* 2. DP Coach Next Best Move */}
      <NextBestMoveCard move={weak} />
      {weak && weakQuestion && <ContextualSectionalOffer exam={weakQuestion.exam} subject={weak.subject} topic={weak.topic} />}

      {/* 3. Recoverable Marks */}
      <RecoverableMarksCard
        totalRecoverableMarks={metrics.totalRecoverableMarks}
        topics={metrics.recoverableTopics}
        answers={answers}
        scoringRule={metrics.scoringRule}
        isEligible={metrics.eligibility.hasRecoverableMarks}
      />

      {/* 5. Topic Heatmap */}
      <TopicHeatmapCard
        topics={metrics.topics}
        isEligible={metrics.eligibility.hasTopicHeatmap}
      />

      {/* 6. Difficulty Breakdown */}
      <DifficultyBreakdownCard
        difficulties={metrics.difficulties}
        isEligible={metrics.eligibility.hasDifficulty}
      />

      {/* 7. Mistake Patterns */}
      <MistakePatternsCard
        patterns={metrics.mistakePatterns}
        isEligible={metrics.eligibility.hasMistakePatterns}
      />

      {/* 8. Time Management */}
      <TimeManagementCard
        timeManagement={metrics.timeManagement}
        totalTimeFormatted={metrics.formattedTime}
        isEligible={metrics.eligibility.hasTimeManagement}
      />

      {/* 9. Recovery Plan */}
      <RecoveryPlanCard
        steps={metrics.recoveryPlan}
        isEligible={metrics.eligibility.hasRecoverableMarks}
      />

      {/* 10. Detailed Review Section */}
      <div ref={solutionsRef} className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Detailed Question Solutions & Explanations
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Examine the official answer key, rationale, syllabus theme, and difficulty for every question.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSolutions(!showSolutions)}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            <Eye className="h-4 w-4" />
            <span>{showSolutions ? "Hide Solutions" : "Review All Solutions"}</span>
          </button>
        </div>

        {showSolutions && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
            {(
              [
                ["all", `All (${metrics.total})`],
                ["incorrect", `Incorrect (${metrics.incorrect})`],
                ["correct", `Correct (${metrics.correct})`],
                ["unattempted", `Unattempted (${metrics.skipped})`],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSolutionFilter(mode)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  solutionFilter === mode
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {label}
              </button>
            ))}
            {subjectFilter && (
              <button type="button" onClick={() => setSubjectFilter(null)}
                className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100">
                {subjectFilter}<X className="h-3 w-3" /><span className="sr-only">Show all subjects</span>
              </button>
            )}
          </div>
        )}

        {showSolutions && (
          <div className="mt-6 space-y-6">
            {filteredQuestions.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                No questions matching this filter.
              </p>
            ) : (
              filteredQuestions.map((q) => {
                const selected = answers[q.id] ?? null;
                return (
                  <div
                    key={q.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50 p-5 shadow-xs"
                  >
                    <QuestionCard
                      question={q}
                      questionNumber={q.q_num}
                      selectedOption={selected}
                      revealed={true}
                      onSelect={() => {}}
                    />
                    <AnswerReveal
                      question={q}
                      selectedOption={selected}
                      visible={true}
                    />
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
