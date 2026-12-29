"use client";

import { useState, useEffect, useRef } from "react";
import type { PracticeQuestion, OptionKey } from "@/lib/practice-types";
import { computeAnalysisMetrics } from "@/lib/analysis/computeAnalysisMetrics";
import { saveCompletedMock } from "@/lib/mockHistory";
import MockDebriefHero from "./MockDebriefHero";
import { ContextualSectionalOffer } from "@/components/mock/ContextualMockOffers";
import CourseNudge from "@/components/learn/CourseNudge";
import NextBestMoveCard from "./NextBestMoveCard";
import RecoverableMarksCard from "./RecoverableMarksCard";
import TopicBreakdownCard from "./TopicBreakdownCard";
import DifficultyBreakdownCard from "./DifficultyBreakdownCard";
import TimeManagementCard from "./TimeManagementCard";
import QuestionCard from "@/components/practice/player/QuestionCard";
import AnswerReveal from "@/components/practice/player/AnswerReveal";
import { getCorrectKey } from "@/lib/practice-types";
import Link from "@/components/common/AppLink";
import { useActivePaper, withPaper } from "@/lib/learner-mode";
import { Eye, House, LogIn } from "lucide-react";

interface FilteredAttemptDebriefProps {
  questions: PracticeQuestion[];
  answers: Record<string, OptionKey>;
  sessionTitle: string;
  totalTimeSpentSeconds: number;
  questionTimes?: Record<string, number>;
  onRetake?: () => void;
  guestSaveHref?: string | null;
  resultId?: string;
}

export default function FilteredAttemptDebrief({
  questions,
  answers,
  sessionTitle,
  totalTimeSpentSeconds,
  questionTimes = {},
  onRetake,
  guestSaveHref,
  resultId,
}: FilteredAttemptDebriefProps) {
  // "Go to Home" returns to the dashboard of the paper this session belongs to.
  const homeLink = withPaper("/dashboard", useActivePaper());
  const examName = questions[0]?.exam || sessionTitle;
  const metrics = computeAnalysisMetrics(questions, answers, totalTimeSpentSeconds, examName);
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
      examTitle: sessionTitle,
      exam: questions[0]?.exam || "Practice Session",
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
  }, [metrics, questions, sessionTitle, totalTimeSpentSeconds]);

  const [showSolutions, setShowSolutions] = useState(false);
  const [solutionFilter, setSolutionFilter] = useState<"all" | "incorrect" | "correct" | "unattempted">("all");

  const filteredQuestions = questions.filter((q) => {
    const selected = answers[q.id];
    const correctKey = getCorrectKey(q);

    if (solutionFilter === "correct") return selected && selected === correctKey;
    if (solutionFilter === "incorrect") return selected && selected !== correctKey;
    if (solutionFilter === "unattempted") return !selected;
    return true;
  });

  return (
    <div className="mx-auto max-w-3xl space-y-7 pb-16 animate-in fade-in duration-300">
      {/* 1. Compact Hero */}
      <MockDebriefHero
        metrics={metrics}
        examTitle={sessionTitle}
        onRetake={onRetake}
        isFiltered={true}
      />

      {/* Put the targeted action beside the recommended next move, before secondary nudges. */}
      <NextBestMoveCard move={weak} action={weak && weakQuestion ? (
        <ContextualSectionalOffer exam={weakQuestion.exam} subject={weak.subject} topic={weak.topic} resultId={resultId} compact />
      ) : undefined} />

      {guestSaveHref && (
        <section aria-label="Save this practice set" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:px-6">
          <p className="max-w-md text-sm text-slate-700">Your results are on this device. Sign in if you want this set in your dashboard.</p>
          <Link href={guestSaveHref} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-bold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
            <LogIn aria-hidden className="h-4 w-4" /> Save my progress
          </Link>
        </section>
      )}

      <CourseNudge questions={questions} answers={answers} />

      {/* 3. Recoverable Marks (if sample threshold met) */}
      <RecoverableMarksCard
        totalRecoverableMarks={metrics.totalRecoverableMarks}
        topics={metrics.recoverableTopics}
        answers={answers}
        scoringRule={metrics.scoringRule}
        isEligible={metrics.eligibility.hasRecoverableMarks}
      />

      {/* 4. Topic Breakdown (Filtered Sessions: topics >= 2 questions) */}
      <TopicBreakdownCard topics={metrics.topics} />

      {/* 5. Difficulty Breakdown */}
      <DifficultyBreakdownCard
        difficulties={metrics.difficulties}
        isEligible={metrics.eligibility.hasDifficulty}
      />

      {/* 6. Time Management */}
      <TimeManagementCard
        timeManagement={metrics.timeManagement}
        totalTimeFormatted={metrics.formattedTime}
        isEligible={metrics.eligibility.hasTimeManagement}
      />

      {/* 7. Detailed Review */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Session Solutions & Explanations
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Review answers, explanations, and themes for this practice run.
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
                      timeSpentSeconds={questionTimes[q.id] ?? null}
                    />
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={homeLink}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
          >
            <House className="h-4 w-4" />
            Go to Home
          </Link>

        </div>
      </section>
    </div>
  );
}
