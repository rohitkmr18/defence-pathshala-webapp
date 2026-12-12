// Post-submission debrief for DP mocks: the score story, the skip-or-guess verdict,
// the subject ledger and the pace/stamina read. Pure functions over the saved review rows,
// so every attempt already stored (old ones without timings included) gets the same debrief.

export type DebriefOutcome = "CORRECT" | "INCORRECT" | "UNANSWERED";
export type DebriefRow = { position: number; subject: string; outcome: DebriefOutcome; marks: number; timeSpentSeconds?: number };
export type DebriefMarking = { correctPoints: number; wrongPoints: number; pointsDivisor: number };

const round2 = (n: number) => Math.round(n * 100) / 100;
const pct = (num: number, den: number) => (den ? Math.round((num / den) * 100) : 0);

export function scoreStory(review: DebriefRow[], marking: DebriefMarking) {
  const perCorrect = marking.correctPoints / marking.pointsDivisor;
  const perWrong = marking.wrongPoints / marking.pointsDivisor;
  const correct = review.filter((r) => r.outcome === "CORRECT").length;
  const wrong = review.filter((r) => r.outcome === "INCORRECT").length;
  const skipped = review.length - correct - wrong;
  const earned = round2(correct * perCorrect);
  const negatives = round2(wrong * perWrong);
  const net = round2(correct * perCorrect - wrong * perWrong);
  const max = round2(review.length * perCorrect);
  const attempted = correct + wrong;
  const accuracy = attempted ? correct / attempted : 0;
  /** Accuracy at which an attempt is worth exactly as much as a skip (25% on the UPSC pattern). */
  const breakEven = perWrong / (perCorrect + perWrong);
  /** Expected marks from one more attempt, at this paper's accuracy. */
  const valuePerAttempt = accuracy * perCorrect - (1 - accuracy) * perWrong;
  return {
    perCorrect, perWrong, correct, wrong, skipped, attempted, earned, negatives, net, max,
    accuracyPercent: Math.round(accuracy * 100), breakEvenPercent: Math.round(breakEven * 100),
    valuePerAttempt: round2(valuePerAttempt),
    /** Score had every wrong answer been left blank. */
    withoutNegatives: earned,
  };
}

export type ScoreStory = ReturnType<typeof scoreStory>;
export type Verdict = { tone: "attempt-more" | "guessing-hurts" | "accuracy" | "balanced" | "too-few"; title: string; body: string; marks?: number };

/** One plain-language call on the attempt strategy, from accuracy versus the break-even point. */
export function strategyVerdict(story: ScoreStory): Verdict {
  const { attempted, accuracyPercent: acc, breakEvenPercent: be, skipped, wrong, negatives, valuePerAttempt } = story;
  if (attempted < 5) {
    return { tone: "too-few", title: "Too few answers to read your strategy", body: `You answered ${attempted} question${attempted === 1 ? "" : "s"}. Attempt at least a few dozen next time and this debrief can tell you whether to attempt more or guess less.` };
  }
  if (acc < be + 10 && wrong >= 3) {
    return { tone: "guessing-hurts", marks: negatives, title: "Guesses are costing you marks", body: `At ${acc}% accuracy you are close to the ${be}% break-even point, so each extra attempt is worth almost nothing on average. Your ${wrong} wrong answers took away ${negatives.toFixed(2)} marks — skip unless you can rule out two options.` };
  }
  const expected = round2(skipped * valuePerAttempt);
  if (acc >= 60 && skipped >= Math.max(5, Math.round((attempted + skipped) * 0.1)) && expected >= 1) {
    return { tone: "attempt-more", marks: expected, title: "You are leaving marks on the table", body: `At ${acc}% accuracy each attempt is worth about +${valuePerAttempt.toFixed(2)} marks on average — far above the ${be}% break-even. If you had been as accurate on your ${skipped} skips, they were worth about +${expected.toFixed(2)}. Attempt more when you can eliminate even one option.` };
  }
  if (wrong >= 5 && negatives >= story.earned * 0.2) {
    return { tone: "accuracy", marks: negatives, title: "Accuracy is your biggest lever", body: `Negatives took ${negatives.toFixed(2)} marks — ${pct(negatives, story.earned)}% of what you earned. Review the wrong answers below before attempting more questions.` };
  }
  return { tone: "balanced", title: "Your attempt strategy is balanced", body: `At ${acc}% accuracy against a ${be}% break-even, the risk you took paid off. Raise the score by turning wrong answers into right ones, subject by subject.` };
}

export type LedgerRow = {
  subject: string; total: number; correct: number; wrong: number; skipped: number;
  net: number; max: number; lost: number; negatives: number; accuracyPercent: number | null; attemptPercent: number;
  averageSeconds: number | null;
};

/** Per subject, in paper order: net marks against the subject's maximum and where the rest went. */
export function subjectLedger(review: DebriefRow[], marking: DebriefMarking): LedgerRow[] {
  const { correctPoints, wrongPoints, pointsDivisor } = marking;
  const map = new Map<string, DebriefRow[]>();
  for (const r of [...review].sort((a, b) => a.position - b.position)) map.set(r.subject, [...(map.get(r.subject) ?? []), r]);
  return [...map.entries()].map(([subject, rows]) => {
    const correct = rows.filter((r) => r.outcome === "CORRECT").length;
    const wrong = rows.filter((r) => r.outcome === "INCORRECT").length;
    const net = round2((correct * correctPoints - wrong * wrongPoints) / pointsDivisor);
    const max = round2(rows.length * correctPoints / pointsDivisor);
    const timed = rows.filter((r) => (r.timeSpentSeconds ?? 0) > 0);
    return {
      subject, total: rows.length, correct, wrong, skipped: rows.length - correct - wrong,
      net, max, lost: round2(max - net), negatives: round2(wrong * wrongPoints / pointsDivisor),
      accuracyPercent: correct + wrong ? pct(correct, correct + wrong) : null,
      attemptPercent: pct(correct + wrong, rows.length),
      averageSeconds: timed.length >= 3 ? Math.round(timed.reduce((n, r) => n + (r.timeSpentSeconds ?? 0), 0) / timed.length) : null,
    };
  });
}

export type PaceQuarter = { label: string; from: number; to: number; attempted: number; total: number; accuracyPercent: number | null; averageSeconds: number };
export type PaceRead = { quarters: PaceQuarter[]; bars: { position: number; seconds: number; outcome: DebriefOutcome }[]; peakSeconds: number; averageSeconds: number; insight: { tone: "fatigue" | "rushed" | "steady"; text: string } };

/** Paper split into four stretches: does accuracy hold up, and does the end get rushed or skipped? */
export function paceRead(review: DebriefRow[]): PaceRead | null {
  const rows = [...review].sort((a, b) => a.position - b.position);
  const timed = rows.filter((r) => (r.timeSpentSeconds ?? 0) > 0);
  const tracked = timed.reduce((n, r) => n + (r.timeSpentSeconds ?? 0), 0);
  if (rows.length < 8 || timed.length < 5 || tracked < 60) return null;
  const size = Math.ceil(rows.length / 4);
  const quarters: PaceQuarter[] = [0, 1, 2, 3].map((i) => {
    const part = rows.slice(i * size, (i + 1) * size);
    const attempted = part.filter((r) => r.outcome !== "UNANSWERED");
    const t = part.filter((r) => (r.timeSpentSeconds ?? 0) > 0);
    return {
      label: `Q${part[0]?.position ?? 0}–${part.at(-1)?.position ?? 0}`, from: part[0]?.position ?? 0, to: part.at(-1)?.position ?? 0,
      attempted: attempted.length, total: part.length,
      accuracyPercent: attempted.length >= 3 ? pct(attempted.filter((r) => r.outcome === "CORRECT").length, attempted.length) : null,
      averageSeconds: t.length ? Math.round(t.reduce((n, r) => n + (r.timeSpentSeconds ?? 0), 0) / t.length) : 0,
    };
  }).filter((q) => q.total > 0);
  const averageSeconds = Math.round(tracked / timed.length);
  const first = quarters[0], last = quarters.at(-1)!;
  let insight: PaceRead["insight"];
  if (first.accuracyPercent !== null && last.accuracyPercent !== null && first.accuracyPercent - last.accuracyPercent >= 15) {
    insight = { tone: "fatigue", text: `Accuracy fell from ${first.accuracyPercent}% in ${first.label} to ${last.accuracyPercent}% in ${last.label}. Build stamina with full-length mocks, or take the paper in two passes so the last stretch is not your tired one.` };
  } else if (first.total && pct(last.attempted, last.total) + 25 <= pct(first.attempted, first.total)) {
    insight = { tone: "rushed", text: `You attempted ${pct(first.attempted, first.total)}% of ${first.label} but only ${pct(last.attempted, last.total)}% of ${last.label}. The end of the paper ran short — move on sooner from questions that stall you.` };
  } else {
    insight = { tone: "steady", text: "Your attempt rate and accuracy held steady from the first question to the last. Keep this pacing." };
  }
  const bars = rows.map((r) => ({ position: r.position, seconds: r.timeSpentSeconds ?? 0, outcome: r.outcome }));
  return { quarters, bars, peakSeconds: Math.max(...bars.map((b) => b.seconds), 1), averageSeconds, insight };
}
