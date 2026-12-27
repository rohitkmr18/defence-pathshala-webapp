import test from "node:test";
import assert from "node:assert/strict";
import { computerShift, inWords } from "../lib/topic-shift.ts";

/** One CDS paper with `n` Computer questions among 120. */
const paper = (year, cycle, n) => Array.from({ length: 120 }, (_, i) => ({ exam: "CDS", year, cycle, topic: i < n ? "ICT & Computing" : "Physics" }));
const bank = (counts) => counts.flatMap((n, i) => paper(2020 + Math.floor(i / 2), i % 2 ? "II" : "I", n));

test("the Computer block is counted paper by paper from the bank", () => {
  const shift = computerShift([...bank([0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 5, 5, 6, 5]).reverse(), { exam: "NDA", year: 2026, cycle: "I", topic: "ICT & Computing" }]);
  assert.deepEqual(shift, {
    papers: [0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 5, 5, 6, 5],
    recent: { papers: 4, total: 21, fewest: 5, since: 2025 },
    before: { papers: 10, total: 2, from: 2020, to: 2024 },
  });
});

test("a new paper keeps the claim exact, and the claim goes when the block stops coming", () => {
  assert.equal(computerShift(bank([0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 5, 5, 6, 5, 4])).recent.fewest, 4);
  assert.equal(computerShift(bank([0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 5, 5, 6, 5, 1])), null);
});

test("no claim from a thin archive, a steady topic or papers with no sitting", () => {
  assert.equal(computerShift(bank([0, 0, 5, 5, 6, 5])), null);
  assert.equal(computerShift(bank([2, 2, 2, 2, 2, 2, 2, 2, 5, 5, 6, 5])), null);
  assert.equal(computerShift(bank([0, 0, 5]).map((r) => ({ ...r, cycle: null }))), null);
  assert.equal(computerShift([]), null);
});

test("counts read as words up to twelve", () => assert.deepEqual([4, 10, 14].map(inWords), ["four", "ten", "14"]));
