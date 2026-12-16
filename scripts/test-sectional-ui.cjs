// Guards the sectional start/debrief refinements: honest price and balance, easy recovery to the
// selected test in the wallet, a next action after the debrief, and the inventory-ranked choices left intact.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const preview = fs.readFileSync('frontend/src/components/mock/SectionalPreview.tsx', 'utf8');
const debrief = fs.readFileSync('frontend/src/components/mock/SectionalDebrief.tsx', 'utf8');

test('start card states price, balance and the free retake before spending', () => {
  assert.match(preview, /uses \{price\} coins\. Your balance: \{inventoryData\.balance\} coins\./);
  assert.match(preview, /Retaking the same set later is free/);
  assert.match(preview, /You need \$\{price - inventoryData\.balance\} more coins to start/);
  assert.match(preview, /walletIntentHref\(selectedIntent, "recharge"\)/);
  assert.equal((preview.match(/href=\{walletHref\}/g) || []).length, 2, 'both recovery links preserve the selected mock');
  assert.doesNotMatch(preview, /href="\/dashboard\/wallet"/);
});
test('prices and sizes stay as agreed', () => {
  const load = require('./test-support/load-ts.cjs')();
  const { sectionalCoinCost } = load('frontend/src/lib/mock/paid-mock-intent.ts');
  assert.equal(sectionalCoinCost(25), 10);
  assert.equal(sectionalCoinCost(50), 15);
  assert.match(preview, /questions: 25, coins: sectionalCoinCost\(25\)/);
  assert.match(preview, /questions: 50, coins: sectionalCoinCost\(50\)/);
  const sections = ['Targeted practice', 'Choose what to practise', 'Coins and question counts', '<SectionalAttemptHistory attempts'].map(label => preview.indexOf(label));
  assert.ok(sections.every((i, n) => i >= 0 && (!n || i > sections[n-1])), "intro, selection, pricing, then history");
  assert.match(preview, /const price = sectionalCoinCost\(choice === 25 \? 25 : 50\);/);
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

test('admin rate is explicit in the chooser and suppresses the low-balance gate', () => {
  assert.match(preview, /inventoryData\?\.adminFree === true/);
  assert.match(preview, /needsCoins = !learnerPreview && !adminFree/);
  assert.match(preview, /adminFree \? 0 : price/);
  assert.match(preview, /adminFree \? "Start free test"/);
});

test('sectional API forwards a zero price ceiling, retains legacy price payload, and uses authenticated identity', async () => {
  const fixtureUser = '00000000-0000-4000-8000-000000000001';
  const requestId = '00000000-0000-4000-8000-000000000002';
  let calls = [];
  const load = require('./test-support/load-ts.cjs')({
    'next/server': { NextResponse: { json: (body, init) => ({ body, ...init }) } },
    '@/lib/mock/sectional-runtime': {
      sectionalRuntime: () => ({ release: 'dp-sec-prod-fixture', attemptUI: true, startRpc: 'dp_sectional_start' }),
      sectionalAttemptsAllowed: () => true,
    },
    '@/lib/wallet/server': {
      walletUser: async () => ({ id: fixtureUser }),
      walletRPC: async (name, args) => {
        calls.push([name,args]);
        return args.p_max_price === 0 ? { status: 'price_changed', price: 10 } : { status: 'started', charged: 10 };
      },
    },
  }, { TextDecoder });
  const route = load('frontend/src/app/api/sectionals/route.ts');
  const origin = 'http://127.0.0.1:4548';
  const send = (price, inputOrigin = origin) => route.POST(new Request(origin + '/api/sectionals', {
    method: 'POST', headers: { origin: inputOrigin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestId, exam: 'CDS', subject: 'Geography', topic: 'Geography',
      kind: 'mixed', count: 25, confirmSpend: true, price, userId: requestId, adminFree: true }),
  }));
  const stale = await send(0);
  assert.equal(stale.status,409);
  assert.equal(stale.body.status,'price_changed');
  assert.equal(calls[0][0],'dp_sectional_start');
  assert.equal(calls[0][1].p_user,fixtureUser);
  assert.equal(calls[0][1].p_max_price,0);
  const legacy = await send(10);
  assert.equal(legacy.status,201);
  assert.ok(!('p_max_price' in calls[1][1]));
  assert.equal((await send(9)).status,400);
  assert.equal((await send(0,'http://127.0.0.1:4550')).status,403);
  assert.equal(calls.length,2);
});
