import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { learnMode, learnPagesOn, learnGatewayEnv, refundedPayment } = await import('../lib/learn/mode.ts');

const base = { NEXT_PUBLIC_SUPABASE_URL: 'https://prod.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'k', LEARN_PRODUCTION_URL: 'https://prod.supabase.co' };

test('Learn is off unless a switch is on', () => {
  assert.equal(learnMode(base), 'off');
  assert.equal(learnPagesOn(base), false);
  assert.equal(learnMode({ ...base, NEXT_PUBLIC_LEARN_LIVE: '1', SUPABASE_SERVICE_ROLE_KEY: undefined }), 'off');
});

test('staging needs a preview and the matching staging database', () => {
  const s = { ...base, NEXT_PUBLIC_LEARN_PILOT: '1', VERCEL_ENV: 'preview', NEXT_PUBLIC_SUPABASE_URL: 'https://stage.supabase.co', LEARN_STAGING_URL: 'https://stage.supabase.co' };
  assert.equal(learnMode(s), 'staging');
  assert.equal(learnMode({ ...s, VERCEL_ENV: 'production' }), 'off', 'the pilot flag never runs on production');
  assert.equal(learnMode({ ...s, LEARN_STAGING_URL: 'https://other.supabase.co' }), 'off');
});

test('live is the launch switch, on production too', () => {
  const l = { ...base, NEXT_PUBLIC_LEARN_LIVE: '1', VERCEL_ENV: 'production' };
  assert.equal(learnMode(l), 'live');
  assert.equal(learnPagesOn(l), true);
  for (const scope of ['preview', 'development', undefined]) {
    assert.equal(learnMode({ ...l, VERCEL_ENV:scope }), 'off');
    assert.equal(learnPagesOn({ ...l, VERCEL_ENV:scope }), false);
  }
  assert.equal(learnMode({ ...l, NEXT_PUBLIC_SUPABASE_URL:'https://stage.supabase.co' }), 'off');
});

test('staging takes Razorpay test keys only, live takes live keys only', () => {
  assert.equal(learnGatewayEnv('staging', { LEARN_TEST_KEY_ID: 'rzp_live_abcdef' }), null);
  assert.equal(learnGatewayEnv('staging', { LEARN_TEST_KEY_ID: 'rzp_test_abcdef', LEARN_TEST_KEY_SECRET: 's', LEARN_TEST_WEBHOOK_SECRET: 'w' }).RAZORPAY_KEY_ID, 'rzp_test_abcdef');
  assert.equal(learnGatewayEnv('live', { LEARN_LIVE_KEY_ID: 'rzp_test_abcdef' }), null);
  const live = learnGatewayEnv('live', { ...base, VERCEL_ENV: 'production', NEXT_PUBLIC_LEARN_LIVE: '1', LEARN_LIVE_KEY_ID: 'rzp_live_abcdef', LEARN_LIVE_KEY_SECRET: 's', LEARN_LIVE_WEBHOOK_SECRET: 'w', LEARN_LIVE_CANARY_USER_ID: 'c', RAZORPAY_KEY_ID: 'rzp_live_wallet' });
  assert.equal(live.RAZORPAY_KEY_ID, 'rzp_live_abcdef', 'Learn never uses the wallet keys');
  assert.equal(live.RAZORPAY_ALLOW_LIVE, 'true');
  assert.equal(live.RAZORPAY_LIVE_CANARY_USER_ID, 'c');
  assert.equal(learnGatewayEnv('off', {}), null);
  assert.equal(learnGatewayEnv('live', { ...base, VERCEL_ENV:'preview', NEXT_PUBLIC_LEARN_LIVE:'1', LEARN_LIVE_KEY_ID:'rzp_live_fixture' }), null);
});

test('refund webhook validates receipt id, status and amount', () => {
  const entity = {id:'rfnd_1',payment_id:'pay_Abc123',status:'processed',amount:6000};
  const event = e => ({event:'refund.processed',payload:{refund:{entity:e}}});
  assert.deepEqual(refundedPayment(event(entity)), {payment:'pay_Abc123',receipt:'rfnd_1',amount:6000});
  assert.equal(refundedPayment(event({...entity,status:'pending'})),null);
  assert.equal(refundedPayment(event({...entity,amount:-1})),null);
  assert.equal(refundedPayment(event({...entity,id:undefined})),null);
  const payment = {id:'pay_Xyz9',currency:'INR',amount:19900,refund_status:'full',amount_refunded:19900};
  assert.deepEqual(refundedPayment({event:'payment.refunded',payload:{payment:{entity:payment}}}), {payment:'pay_Xyz9',receipt:'full',amount:19900});
  assert.equal(refundedPayment({event:'payment.refunded',payload:{payment:{entity:{...payment,refund_status:'partial',amount_refunded:6000}}}}),null);
  assert.equal(refundedPayment({event:'payment.captured',payload:{payment:{entity:payment}}}),null);
});

test('course pages index only when live, and the reconciliation cron is set', () => {
  const page = readFileSync(new URL('../app/learn/courses/[sku]/page.tsx', import.meta.url), 'utf8');
  assert.match(page, /learnMode\(\) === "live"/);
  const sitemap = readFileSync(new URL('../app/sitemap.ts', import.meta.url), 'utf8');
  const catalogue = readFileSync(new URL('../lib/learn/catalogue.ts', import.meta.url), 'utf8');
  const skus = [...catalogue.matchAll(/^\s+sku: "([a-z]+)"/gm)].map((m) => m[1]);
  assert.deepEqual(JSON.parse(sitemap.match(/LEARN_COURSE_SKUS = (\[[^\]]+\])/)[1]), skus, 'sitemap courses match the catalogue');
  const vercel = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
  assert.deepEqual(vercel.crons.map((c) => c.path), ['/api/learn/store']);
  const route = readFileSync(new URL('../app/api/learn/store/route.ts', import.meta.url), 'utf8');
  assert.match(route, /Bearer \$\{secret\}/);
});
