// After a course payment: the learner must see the course open, and must never be asked to pay twice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { register } from 'node:module';

const src = new URL('../', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) {
  if (s.startsWith('@/')) return n(${JSON.stringify(src)} + s.slice(2) + '.ts', c);
  if (/^\\.\\.?\\/(?!.*\\.[cm]?[jt]s$)/.test(s)) return n(s + '.ts', c);
  return n(s, c);
}`));

const { razorpay } = await import('../lib/wallet/razorpay.ts');
const { confirmPayment } = await import('../lib/learn/confirm-payment.ts');
const { learnGatewayEnv } = await import('../lib/learn/mode.ts');
const { buyCourse, checkoutMessage } = await import('../app/learn/courses/store-client.ts');

const cfg = { origin: 'https://razorpay.test', keyId: 'rzp_live_abcdef', keySecret: 'secret', webhookSecret: 'hook' };
const payment = (over = {}) => ({ id: 'pay_1', order_id: 'order_1', amount: 19900, currency: 'INR', captured: true, status: 'captured', amount_refunded: 0, ...over });
const evidence = { order: 'order_1', payment: 'pay_1', amount: 19900, currency: 'INR' };
const sign = (secret) => createHmac('sha256', secret).update('order_1|pay_1').digest('hex');
function gateway(item) {
  const calls = [];
  return { calls, g: razorpay(cfg, async (url) => {
    const path = String(url).replace(cfg.origin, '');
    calls.push(path);
    return Response.json(path.startsWith('/v1/orders/') ? { items: item ? [item] : [] } : item);
  }) };
}
console.warn = () => {};

test('a good checkout signature is enough, with one look-up', async () => {
  const { g, calls } = gateway(payment());
  assert.deepEqual(await confirmPayment(g, 'order_1', 'pay_1', sign('secret')), evidence);
  assert.deepEqual(calls, ['/v1/payments/pay_1']);
});

test('a missing or refused signature falls back to what Razorpay holds for the order', async () => {
  for (const signature of [undefined, 'nonsense', sign('secret\n')]) {
    const { g, calls } = gateway(payment());
    assert.deepEqual(await confirmPayment(g, 'order_1', 'pay_1', signature), evidence);
    assert.deepEqual(calls, ['/v1/orders/order_1/payments']);
  }
});

test('nothing opens without a captured, unrefunded payment on that same order', async () => {
  for (const item of [null, payment({ captured: false, status: 'authorized' }), payment({ amount_refunded: 19900 }), payment({ order_id: 'order_2' })])
    assert.equal(await confirmPayment(gateway(item).g, 'order_1', 'pay_1', 'nonsense'), null);
});

test('stray white space around the key secret is dropped', () => {
  const env = { NEXT_PUBLIC_SUPABASE_URL: 'https://p.co', SUPABASE_SERVICE_ROLE_KEY: 'k', LEARN_PRODUCTION_URL: 'https://p.co', VERCEL_ENV: 'production', NEXT_PUBLIC_LEARN_LIVE: '1', LEARN_LIVE_KEY_ID: 'rzp_live_abcdef', LEARN_LIVE_KEY_SECRET: ' secret\n', LEARN_LIVE_WEBHOOK_SECRET: 'hook' };
  assert.equal(learnGatewayEnv('live', env).RAZORPAY_KEY_SECRET, 'secret');
});

/** A buyer's browser: `act` plays the Razorpay window, `server` answers our own endpoint. */
function browser(act, server) {
  const actions = [];
  globalThis.window = { Razorpay: class { constructor(o) { this.o = o; } open() { act(this.o); } } };
  globalThis.fetch = async (url, init) => {
    if (!String(url).includes('/api/learn/store')) return Response.json({});
    const { action } = JSON.parse(init.body);
    actions.push(action);
    const [status, body] = server(action, actions.filter((a) => a === action).length);
    return Response.json(body ?? {}, { status });
  };
  return actions;
}
const order = [200, { key: 'k', order: 'order_1', amount: 19900 }];
const mine = (sku = 'physics') => [200, { enabled: true, history: [{ sku, paid: '2026-12-24', expires: '2999-01-01' }] }];
const none = [200, { enabled: true, history: [] }];
const pay = (o) => { o.handler({ razorpay_payment_id: 'pay_1', razorpay_signature: 'x' }); o.modal.ondismiss(); };
const quick = [0, 1, 1];

test('a payment our check refuses still opens the course once the webhook has recorded it', async () => {
  const actions = browser(pay, (a, n) => a === 'order' ? order : a === 'verify' ? [400] : n < 2 ? none : mine());
  assert.equal(await buyCourse('physics', 'Physics course', 180, quick), true);
  assert.deepEqual(actions, ['order', 'verify', 'status', 'status']);
});

test('a payment nobody has confirmed yet is reported as pending, never as a failed checkout', async () => {
  browser(pay, (a) => a === 'order' ? order : a === 'verify' ? [503] : none);
  const e = await buyCourse('physics', 'Physics course', 180, quick).catch((x) => x);
  assert.equal(e.message, 'pending');
  assert.match(checkoutMessage(e), /don’t pay again/);
  assert.doesNotMatch(checkoutMessage(Error('503')), /pay again/);
});

test('tapping enrol again after paying opens the course instead of a second checkout', async () => {
  browser(() => assert.fail('no second checkout'), (a) => a === 'order' ? [403] : mine());
  assert.equal(await buyCourse('physics', 'Physics course', 180, quick), true);
});

test('closing the window finds a UPI payment that finished in the other app', async () => {
  const close = (o) => o.modal.ondismiss();
  browser(close, (a) => a === 'order' ? order : mine());
  assert.equal(await buyCourse('physics', 'Physics course', 180, quick), true);
  browser(close, (a) => a === 'order' ? order : none);
  assert.equal(await buyCourse('physics', 'Physics course', 180, quick), false);
});

test('owning one course does not pass for owning the combo', async () => {
  browser(() => {}, (a) => a === 'order' ? [403] : mine());
  await assert.rejects(buyCourse('science-combo', 'All three', 180, quick), { message: '403' });
});

const { COURSES, courseEntry, findLesson, moduleTest, sheetsLine } = await import('../lib/learn/catalogue.ts');

test('an owned course opens in the player, at the lesson that was tapped', () => {
  assert.equal(courseEntry('physics'), '/learn/courses?resume=physics');
  const link = new URL(courseEntry('physics', 'Newton’s Laws, Friction & Impulse'), 'https://x.test');
  assert.equal(link.searchParams.get('resume'), 'physics');
  assert.equal(link.searchParams.get('lesson'), 'Newton’s Laws, Friction & Impulse');
});

test('syllabus titles find their stored lesson despite small wording differences', () => {
  const stored = ['Motion Graphs', 'Motion Graphs', 'Eye Instruments and Dispersion', 'Atoms Nuclei and Half Life', 'Digestion And Absorption', 'Module assessment', 'Chemistry course final'].map((lesson) => ({ lesson }));
  for (const [title, at] of [['Motion Graphs', 0], ['Eye, Instruments and Dispersion', 2], ['Atoms, Nuclei and Half-Life', 3], ['Digestion and Absorption', 4], ['Course final', 6], ['Something else', -1], ['', -1]])
    assert.equal(findLesson(stored, title), at, title);
});

test('each module test opens its own test, not the first one', () => {
  const stored = [['1. Mechanics I', 'video'], ['1. Mechanics I', 'assessment'], ['2. Mechanics II', 'quiz'], ['2. Mechanics II', 'assessment'], ['12. Extra', 'assessment']]
    .map(([module, kind]) => ({ module, kind, lesson: kind === 'assessment' ? 'Module assessment' : 'x' }));
  assert.deepEqual([1, 2, 12, 3].map((n) => findLesson(stored, moduleTest(n))), [1, 3, 4, -1]);
  // Chemistry has one graded test, so its page must not promise one per module.
  assert.deepEqual(COURSES.filter((c) => c.oneTest).map((c) => c.sku), ['chemistry']);
});

test('the price card promises an ebook only where the course has one', () => {
  assert.deepEqual(COURSES.map((c) => `${c.sku}: ${sheetsLine(c)}`),
    ['physics: 31 revision sheets and an ebook', 'biology: 30 revision sheets', 'chemistry: 28 revision sheets']);
});

test('no syllabus lesson is left without a way into the course', () => {
  for (const c of COURSES) for (const m of c.modules) for (const l of m.lessons) assert.match(courseEntry(c.sku, l), /&lesson=./);
});

const { quizText } = await import('../lib/learn/quiz-text.ts');
const { accessUntil } = await import('../app/learn/courses/store-client.ts');

test('quiz text shows arithmetic, never maths code', () => {
  assert.equal(quizText('\\(0.40\\times500\\times15=3000\\) J.'), '0.40×500×15=3000 J.');
  assert.equal(quizText('Take \\(L_f=334\\) kJ/kg.'), 'Take Lf=334 kJ/kg.');
  assert.equal(quizText('f(x) = 2x (metres)'), 'f(x) = 2x (metres)');
});

test('numbered statements get a line each, and the question its own line', () => {
  assert.equal(quizText('Consider two statements. 1. It has many tissues. 2. It is an organ. Which is correct?'),
    'Consider two statements.\n1. It has many tissues.\n2. It is an organ.\nWhich is correct?');
  assert.equal(quizText('A mass of 1. 5 kg falls. What is its weight?'), 'A mass of 1. 5 kg falls. What is its weight?');
});

test('the learner is told until when a course stays open', () => {
  const until = (expires, sku = 'physics') => accessUntil({ enabled: true, history: [{ sku, paid: '', expires }] }, 'physics');
  assert.equal(until('2099-06-22T19:38:46Z'), '23 Jun 2099', 'the date in India');
  assert.equal(until('2099-06-22T10:00:00Z', 'science-combo'), '22 Jun 2099');
  assert.equal(until('2020-01-01'), undefined);
  assert.equal(accessUntil(undefined, 'physics'), undefined);
});

test('course checkout opens with UPI first and keeps every other method', async () => {
  let seen;
  browser((o) => { seen = o; o.modal.ondismiss(); }, (a) => a === 'order' ? order : none);
  await buyCourse('physics', 'Physics course', 180, quick);
  assert.deepEqual(seen.config.display.sequence, ['block.upi']);
  assert.deepEqual(seen.config.display.blocks.upi.instruments, [{ method: 'upi' }]);
  assert.equal(seen.config.display.preferences.show_default_blocks, true);
});
