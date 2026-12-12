// Funnel milestones only; no network, Supabase credentials, or payment calls.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const createLoader = require('../test-support/load-ts.cjs');

const MODULE = 'frontend/src/lib/mock/paid-growth-events.ts';
function harness() {
  const window = { dataLayer: [] };
  const values = new Map();
  const sessionStorage = {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
  };
  const load = () => createLoader({}, { window, sessionStorage })(MODULE);
  return { load, read: () => JSON.parse(JSON.stringify(window.dataLayer.map((item) => Array.from(item)))) };
}
const attempt = {
  exam: 'CDS', count: 25, attemptId: 'sectional-test-uuid', runNumber: 1,
  charged: 10, topic: 'omit this', selected: { 1: 'A' }, email: 'omit@example.invalid',
};

test('starts only confirmed paid starts, uses a fixed payload, and dedupes per attempt', () => {
  const { load, read } = harness();
  const { recordSectionalStage: track } = load();
  track('start', { ...attempt, charged: 0 });
  track('start', { ...attempt, charged: 15 });
  track('start', { ...attempt, exam: 'unknown' });
  track('start', { ...attempt, count: 99 });
  assert.equal(read().length, 0);
  track('start', attempt);
  track('start', attempt);
  load().recordSectionalStage('start', attempt);
  track('start', { ...attempt, count: 50, charged: 15, attemptId: 'second-uuid' });
  assert.deepEqual(read(), [
    ['event', 'sectional_start', { exam: 'CDS', question_count: 25 }],
    ['event', 'sectional_start', { exam: 'CDS', question_count: 50 }],
  ]);
});

test('only original runs count submits and debriefs; repeat views are separate from submits and deduped', () => {
  const { load, read } = harness();
  const { recordSectionalStage: track } = load();
  for (const stage of ['submit', 'debrief_view']) {
    track(stage, { ...attempt, runNumber: 2 });
    track(stage, attempt);
    load().recordSectionalStage(stage, attempt);
  }
  assert.deepEqual(read(), [
    ['event', 'sectional_submit', { exam: 'CDS', question_count: 25 }],
    ['event', 'sectional_debrief_view', { exam: 'CDS', question_count: 25 }],
  ]);
});

test('wallet analytics use only a new grant and a checkout open without purchase or order identifiers', () => {
  const { load, read } = harness();
  const { recordWelcomeCoins, recordRechargeCheckout } = load();
  for (const failure of ['already_claimed', 'duplicate_identity', 'disabled', 'not_eligible']) recordWelcomeCoins(failure);
  recordWelcomeCoins('claimed');
  recordRechargeCheckout(0, 'test-razorpay-order-id');
  recordRechargeCheckout(9900, undefined);
  recordRechargeCheckout(9900, 'test-razorpay-order-id');
  recordRechargeCheckout(9900, 'test-razorpay-order-id');
  assert.deepEqual(read(), [
    ['event', 'wallet_welcome_claim', {}],
    ['event', 'wallet_recharge_begin_checkout', { currency: 'INR', amount_paise: 9900 }],
  ]);
});

test('measurement cannot throw into user actions', () => {
  const { recordSectionalStage, recordWelcomeCoins, recordRechargeCheckout } = createLoader({
    '@/lib/learning-events': { trackLearningEvent: () => { throw Error('Storage blocked'); } },
  })(MODULE);
  assert.doesNotThrow(() => recordSectionalStage('start', attempt));
  assert.doesNotThrow(() => recordWelcomeCoins('claimed'));
  assert.doesNotThrow(() => recordRechargeCheckout(9900, 'order-synthetic'));
});

test('UI records only the intended server-confirmed milestones and checkout opens', () => {
  const read = (path) => fs.readFileSync(path, 'utf8');
  const preview = read('frontend/src/components/mock/SectionalPreview.tsx');
  const player = read('frontend/src/components/mock/SectionalPlayer.tsx');
  const wallet = read('frontend/src/app/dashboard/wallet/wallet-client.tsx');
  assert.match(preview, /response\.status === 201 && data\.status === "started"[\s\S]*?recordSectionalStage\("start",/);
  assert.match(player, /if \(result && attempt\?\.submittedAt\) recordSectionalStage\("debrief_view",/);
  assert.match(player, /if \(!retake\) recordSectionalStage\("submit",/);
  assert.match(wallet, /if \(status === 200\) recordWelcomeCoins\(data\.result\)/);
  assert.match(wallet, /rzp\.open\(\);\s+recordRechargeCheckout\(created\.data\.amount, created\.data\.order\)/);
  assert.doesNotMatch(wallet, /trackLearningEvent\("purchase"/);
});
