import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreStory, strategyVerdict, subjectLedger, paceRead } from '../lib/mock/debrief.ts';

// CDS GK: +100/120 per correct, −100/360 per wrong.
const MARKING = { correctPoints: 15, wrongPoints: 5, pointsDivisor: 18 };
const row = (position, subject, outcome, timeSpentSeconds) => ({
  position, subject, outcome, timeSpentSeconds,
  marks: outcome === 'CORRECT' ? 15 / 18 : outcome === 'INCORRECT' ? -5 / 18 : 0,
});

test('score story splits earned and negatives and finds the 25% break-even', () => {
  const s = scoreStory([row(1, 'H', 'CORRECT'), row(2, 'H', 'INCORRECT'), row(3, 'H', 'UNANSWERED')], MARKING);
  assert.equal(s.earned, 0.83);
  assert.equal(s.negatives, 0.28);
  assert.equal(s.net, 0.56);
  assert.equal(s.withoutNegatives, 0.83);
  assert.equal(s.breakEvenPercent, 25);
  assert.equal(s.max, 2.5);
});

test('verdict: accurate learner who skipped a lot is told to attempt more', () => {
  const review = [
    ...Array.from({ length: 40 }, (_, i) => row(i + 1, 'H', i < 32 ? 'CORRECT' : 'INCORRECT')),
    ...Array.from({ length: 20 }, (_, i) => row(41 + i, 'H', 'UNANSWERED')),
  ];
  const v = strategyVerdict(scoreStory(review, MARKING));
  assert.equal(v.tone, 'attempt-more');
  assert.ok(v.marks > 10);
});

test('verdict: near break-even accuracy means guesses hurt', () => {
  const review = Array.from({ length: 40 }, (_, i) => row(i + 1, 'H', i < 12 ? 'CORRECT' : 'INCORRECT'));
  assert.equal(strategyVerdict(scoreStory(review, MARKING)).tone, 'guessing-hurts');
});

test('verdict: too few answers says so instead of guessing', () => {
  assert.equal(strategyVerdict(scoreStory([row(1, 'H', 'CORRECT'), row(2, 'H', 'UNANSWERED')], MARKING)).tone, 'too-few');
});

test('ledger keeps paper order and accounts for every mark', () => {
  const l = subjectLedger([row(2, 'Polity', 'INCORRECT'), row(1, 'History', 'CORRECT'), row(3, 'Polity', 'CORRECT'), row(4, 'Polity', 'UNANSWERED')], MARKING);
  assert.deepEqual(l.map((r) => r.subject), ['History', 'Polity']);
  const p = l[1];
  assert.equal(p.net, 0.56);
  assert.equal(p.max, 2.5);
  assert.equal(p.lost, 1.94);
  assert.equal(p.negatives, 0.28);
  assert.equal(p.accuracyPercent, 50);
  assert.equal(p.attemptPercent, 67);
  assert.equal(p.averageSeconds, null);
});

test('pace read is skipped for attempts saved before timings existed', () => {
  assert.equal(paceRead(Array.from({ length: 20 }, (_, i) => row(i + 1, 'H', 'CORRECT'))), null);
});

test('pace read spots a late accuracy drop', () => {
  const review = Array.from({ length: 40 }, (_, i) => row(i + 1, 'H', i < 30 ? 'CORRECT' : 'INCORRECT', 40));
  const p = paceRead(review);
  assert.equal(p.quarters.length, 4);
  assert.equal(p.insight.tone, 'fatigue');
  assert.equal(p.averageSeconds, 40);
});

test('pace read spots a rushed, skipped ending', () => {
  const review = Array.from({ length: 40 }, (_, i) => row(i + 1, 'H', i < 30 ? 'CORRECT' : 'UNANSWERED', i < 30 ? 50 : 2));
  assert.equal(paceRead(review).insight.tone, 'rushed');
});
