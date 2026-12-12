// Guards the sectional start/debrief refinements: honest price and balance, easy recovery to the
// recharge section, a next action after the debrief, and the inventory-ranked choices left intact.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const preview = fs.readFileSync('frontend/src/components/mock/SectionalPreview.tsx', 'utf8');
const debrief = fs.readFileSync('frontend/src/components/mock/SectionalDebrief.tsx', 'utf8');

test('start card states price, balance and the free retake before spending', () => {
  assert.match(preview, /uses \{price\} coins\. Your balance: \{inventoryData\.balance\} coins\./);
  assert.match(preview, /Retaking the same set later is free/);
  assert.match(preview, /You need \$\{price - inventoryData\.balance\} more coins to start/);
  assert.equal((preview.match(/\/dashboard\/wallet#recharge-h/g) || []).length, 2, 'both recovery links land on the recharge section');
  assert.doesNotMatch(preview, /href="\/dashboard\/wallet"/);
});
test('prices and sizes stay as agreed', () => {
  assert.match(preview, /questions: 25, coins: 10/);
  assert.match(preview, /questions: 50, coins: 15/);
  assert.match(preview, /const price = choice === 25 \? 10 : 15;/);
});
test('inventory ranking is preserved and no counts are shown', () => {
  assert.ok(preview.includes("const rankedPools = [...paper.pools].sort((a,b)=>subjectRank(b)-subjectRank(a))"));
  assert.match(preview, /label:"Mixed topics"/);
  const sql = fs.readFileSync('supabase/pending/sectionals/selection-order.sql', 'utf8');
  assert.match(sql, /count\(distinct/i);
  assert.match(sql, /order by[^;]+desc/i);
  assert.match(preview, /\.sort\(\(a,b\)=>rankFor\(pool,b\.value\)-rankFor\(pool,a\.value\)\)/);
  assert.doesNotMatch(preview, /\{stock\.available\}|\{stock\.total\}|available questions/i);
});
test('debrief offers a free retake and a next area, with no rank or percentile claims', () => {
  assert.match(debrief, /Retake this set · no coins/);
  assert.match(debrief, /href="\/mock-tests\?mode=sectional"[^>]*>Practise another area/);
  assert.doesNotMatch(debrief, /\b(rank|percentile|leaderboard|guarantee)\b/i);
});

test('protected rehearsal describes the live price without blocking an unfunded preview learner', () => {
  assert.match(preview, /needsCoins = !learnerPreview/);
  assert.match(preview, /Preview is free\. Live price: \{price\} coins/);
});
