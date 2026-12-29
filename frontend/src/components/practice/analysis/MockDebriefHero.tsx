"use client";

import Link from "@/components/common/AppLink";
import { useActivePaper, withPaper } from "@/lib/learner-mode";
import { Clock, House, ListChecks, RotateCcw, Target, TrendingDown } from "lucide-react";
import type { AnalysisMetrics } from "@/lib/analysis/computeAnalysisMetrics";
import ResultHero, { resultActionClass } from "@/components/results/ResultHero";

interface MockDebriefHeroProps {
  metrics: AnalysisMetrics;
  examTitle: string;
  onRetake?: () => void;
  isFiltered?: boolean;
}

/** Results header for past UPSC papers and drills, in the shared ResultHero layout. */
export default function MockDebriefHero({ metrics, examTitle, onRetake, isFiltered = false }: MockDebriefHeroProps) {
  // "Dashboard" returns to the dashboard of the paper this attempt belongs to.
  const homeLink = withPaper("/dashboard", useActivePaper());
  const penalty = metrics.scoringRule?.penaltyMarks ?? 0;
  const lost = Math.round(metrics.incorrect * penalty * 100) / 100;

  return (
    <ResultHero
      eyebrow={isFiltered ? "Drill · Debrief" : "Past paper · Debrief"}
      title={examTitle}
      subtitle={isFiltered ? "How this set went and what to fix next" : "Scored with UPSC negative marking"}
      actions={<>
        {onRetake && (
          <button type="button" onClick={onRetake} className={resultActionClass.ghost}><RotateCcw className="h-3.5 w-3.5" />Retake</button>
        )}
        <Link href={homeLink} className={resultActionClass.solid}><House className="h-3.5 w-3.5" />Dashboard</Link>
      </>}
      score={metrics.netScore}
      max={metrics.maxMarks}
      scoringNote={`${metrics.scoringRule?.schemeLabel ?? "+2.00 / -0.67"} marking, 0 for skipped.`}
      stats={[
        { label: "Accuracy", value: `${metrics.accuracyRate}%`, hint: "excludes skipped questions", icon: Target },
        { label: "Attempted", value: `${metrics.attempted}/${metrics.total}`, hint: `${metrics.attemptRate}% of the set`, icon: ListChecks },
        { label: "Time used", value: metrics.formattedTime, hint: `~${metrics.timeManagement.avgTimePerQuestionSeconds}s per question`, icon: Clock },
        { label: "Lost to negatives", value: `−${lost}`, hint: `${metrics.incorrect} wrong answers`, icon: TrendingDown },
      ]}
      outcome={{ correct: metrics.correct, incorrect: metrics.incorrect, skipped: metrics.skipped }}
      recoverable={metrics.totalRecoverableMarks}
    />
  );
}
