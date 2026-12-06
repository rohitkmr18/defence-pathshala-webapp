import test from 'node:test';
import assert from 'node:assert/strict';
import { istDay, activeDaySet, summarizeStreak } from '../lib/streak.ts';

// 6 Dec 2026, 10:00 IST
const NOW = Date.parse('2026-12-06T04:30:00Z');

test('IST day: 11:30 pm IST stays on the same day, unlike UTC', () => {
  assert.equal(istDay(Date.parse('2026-12-05T18:00:00Z')), '2026-12-05'); // 23:30 IST
  assert.equal(istDay(Date.parse('2026-12-05T18:31:00Z')), '2026-12-06'); // 00:01 IST
});

test('streak counts back from today across answers, sessions and visits', () => {
  const days = activeDaySet(['2026-12-06', '2026-12-05T10:00:00Z', Date.parse('2026-12-04T03:00:00Z'), null, 'bad']);
  const s = summarizeStreak(days, NOW);
  assert.equal(s.current, 3);
  assert.equal(s.activeToday, true);
});

test('no activity yet today keeps the streak that ran until yesterday', () => {
  const s = summarizeStreak(activeDaySet(['2026-12-05', '2026-12-04']), NOW);
  assert.equal(s.current, 2);
  assert.equal(s.activeToday, false);
});

test('a missed day resets the current streak but not the longest', () => {
  const s = summarizeStreak(activeDaySet(['2026-12-06', '2026-12-03', '2026-12-02', '2026-12-01', '2026-11-30']), NOW);
  assert.equal(s.current, 1);
  assert.equal(s.longest, 4);
});

test('streak is not capped at 28 days', () => {
  const days = new Set(Array.from({ length: 40 }, (_, i) => istDay(NOW - i * 86400000)));
  const s = summarizeStreak(days, NOW);
  assert.equal(s.current, 40);
  assert.equal(s.last28.length, 28);
  assert.equal(s.activeDays28, 28);
  assert.equal(s.last28.at(-1).date, '2026-12-06');
});
