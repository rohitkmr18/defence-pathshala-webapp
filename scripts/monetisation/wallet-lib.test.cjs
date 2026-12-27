// Unit and route tests for the wallet server layer. Real production modules run through the TS
// loader; only the database, session and network seams are replaced. No network, no credentials.
//   node --test scripts/monetisation/wallet-lib.test.cjs
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');
const createLoader = require('../test-support/load-ts.cjs');

const U = '00000000-0000-4000-8000-000000000001';
const ADMIN = '00000000-0000-4000-8000-0000000000aa';
const T1 = '00000000-0000-4000-8000-000000000101';
const ORIGIN = 'https://dp.example';
const KEY = 'rzp_test_abcdef123456', SECRET = 'checkout-secret', HOOK = 'webhook-secret';
const sign = (secret, data) => createHmac('sha256', secret).update(data).digest('hex');
// Objects built inside the loader's VM realm have a different prototype, so compare by content.
const canon = (x) => JSON.stringify(x, (_k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
const same = (a, b, msg) => assert.equal(canon(a), canon(b), msg);
const json = (body, init = {}) => ({ status: init.status ?? 200, body, headers: init.headers ?? {} });

let s;
beforeEach(() => {
  s = { user: { id: U }, admin: { isAdmin: false, user: null }, calls: [], gatewayCalls: [],
    rpc: async () => null, titles: [{ id: T1, title: 'CDS GK Full Mock 01' }],
    payments: new Map(), orderPayments: new Map(), orders: 0 };
});
const fakeFetch = async (url, init = {}) => {
  s.gatewayCalls.push([url, init.method ?? 'GET']);
  const path = new URL(url).pathname;
  if (path === '/v1/orders') {
    const body = JSON.parse(init.body);
    return { ok: true, json: async () => ({ id: 'order_gen' + ++s.orders, amount: body.amount, currency: 'INR' }) };
  }
  const listed = path.match(/^\/v1\/orders\/([^/]+)\/payments$/);
  if (listed) return s.orderPayments.has(listed[1]) ? { ok: true, json: async () => ({ items: s.orderPayments.get(listed[1]) }) } : { ok: false, json: async () => ({}) };
  const p = s.payments.get(path.split('/').pop());
  return p ? { ok: true, json: async () => p } : { ok: false, json: async () => ({}) };
};
const mocks = () => ({
  'next/server': { NextResponse: { json } },
  '@/lib/wallet/server': {
    walletUser: async () => s.user,
    walletRPC: async (name, args) => { s.calls.push([name, args]); return s.rpc(name, args); },
    walletAdmin: () => ({ from: () => { const q = { select: () => q, in: async () => ({ data: s.titles }), eq: () => q, order: async () => ({ data: s.titles }), maybeSingle: async () => ({ data: s.profile ?? null }) }; return q; } }),
  },
  '@/lib/admin': { checkIsAdmin: async () => s.admin, hasSameOrigin: (r) => r.headers.get('origin') === new URL(r.url).origin },
});
const BASE_ENV = { NODE_ENV: 'development', DP_WALLET_ENABLED: 'true',
  NEXT_PUBLIC_SUPABASE_URL: 'https://pxfstrzceyxnweeaydvz.supabase.co',
  RAZORPAY_KEY_ID: KEY, RAZORPAY_KEY_SECRET: SECRET, RAZORPAY_WEBHOOK_SECRET: HOOK, RAZORPAY_API_ORIGIN: 'http://127.0.0.1:9' };
const loader = (env = BASE_ENV) => createLoader(mocks(), { process: { env }, Buffer, AbortSignal, fetch: fakeFetch, setTimeout });
const walletRoute = (env) => loader(env)('frontend/src/app/api/wallet/[action]/route.ts');
const adminRoute = (env) => loader(env)('frontend/src/app/api/admin/monetisation/[action]/route.ts');
const ctx = (action) => ({ params: Promise.resolve({ action }) });
const post = (action, body, { origin = ORIGIN, headers = {}, raw } = {}) =>
  new Request(`${ORIGIN}/api/wallet/${action}`, { method: 'POST', headers: { ...(origin ? { origin } : {}), 'content-type': 'application/json', ...headers }, body: raw ?? JSON.stringify(body ?? {}) });
const snapshot = (over = {}) => ({ balance: { purchased: 0, promotional: 0 }, ledger: [], signup_claimed: false,
  plans: [{ code: 'STARTER', amount_paise: 9900, purchased: 99, promotional: 11 }],
  products: [{ engine: 'mock', test_id: T1, coin_price: 40, access: 'locked' }], ...over });
const captured = (order, payment, over = {}) => ({ id: payment, order_id: order, amount: 9900, currency: 'INR', status: 'captured', captured: true, amount_refunded: 0, ...over });

test('wallet is off unless explicitly enabled, and only allowed projects are reachable', () => {
  const { walletEnabled, isWalletProjectAllowed, loopbackDevOrigin } = loader()('frontend/src/lib/wallet/config.ts');
  const staging = 'https://pxfstrzceyxnweeaydvz.supabase.co', prod = 'https://afhwegrxnvgsqbqadvwr.supabase.co';
  const ok = (over) => isWalletProjectAllowed({ NODE_ENV: 'production', DP_WALLET_ENABLED: 'true', NEXT_PUBLIC_SUPABASE_URL: staging, ...over });
  assert.equal(walletEnabled({}), false);
  assert.equal(walletEnabled({ DP_WALLET_ENABLED: 'TRUE' }), false);
  assert.equal(ok({ DP_WALLET_ENABLED: undefined }), false, 'off by default');
  assert.equal(ok({}), true, 'staging');
  assert.equal(ok({ NEXT_PUBLIC_SUPABASE_URL: prod }), false, 'production needs its own flag');
  assert.equal(ok({ NEXT_PUBLIC_SUPABASE_URL: prod, DP_WALLET_PRODUCTION_ENABLED: 'true' }), true);
  assert.equal(ok({ NEXT_PUBLIC_SUPABASE_URL: prod, DP_WALLET_PRODUCTION_ENABLED: 'true', VERCEL_ENV: 'preview' }), false, 'never on previews');
  assert.equal(ok({ NEXT_PUBLIC_SUPABASE_URL: 'https://other.supabase.co' }), false);
  assert.equal(ok({ NEXT_PUBLIC_SUPABASE_URL: 'http://pxfstrzceyxnweeaydvz.supabase.co' }), false);
  assert.equal(ok({ NEXT_PUBLIC_SUPABASE_URL: undefined }), false);
  const dev = { NODE_ENV: 'development', DP_WALLET_ENABLED: 'true', NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:4557' };
  assert.equal(isWalletProjectAllowed(dev), true, 'loopback fixture under next dev');
  assert.equal(isWalletProjectAllowed({ ...dev, NODE_ENV: 'production' }), false);
  assert.equal(isWalletProjectAllowed({ ...dev, VERCEL: '1' }), false);
  assert.equal(isWalletProjectAllowed({ ...dev, VERCEL_ENV: 'production' }), false);
  assert.equal(loopbackDevOrigin('http://127.0.0.1:9/admin', dev), null);
  assert.equal(loopbackDevOrigin('http://localhost:9', dev), null);
  assert.equal(loopbackDevOrigin('http://127.0.0.1', dev), null, 'port required');
});

test('Razorpay configuration: live keys stay locked until the launch flag, fixture origin is dev-only', () => {
  const { razorpayConfig } = loader()('frontend/src/lib/wallet/razorpay.ts');
  const prod = { NODE_ENV: 'production', RAZORPAY_KEY_ID: KEY, RAZORPAY_KEY_SECRET: SECRET, RAZORPAY_WEBHOOK_SECRET: HOOK };
  assert.equal(razorpayConfig({}), null);
  assert.equal(razorpayConfig({ ...prod, RAZORPAY_WEBHOOK_SECRET: undefined }), null);
  assert.equal(razorpayConfig({ ...prod, RAZORPAY_KEY_ID: 'rzp_nope_123456' }), null);
  assert.equal(razorpayConfig(prod).origin, 'https://api.razorpay.com');
  assert.equal(razorpayConfig({ ...prod, RAZORPAY_API_ORIGIN: 'http://127.0.0.1:9' }), null, 'no override in production');
  assert.equal(razorpayConfig({ ...prod, NODE_ENV: 'development', RAZORPAY_API_ORIGIN: 'http://127.0.0.1:9' }).origin, 'http://127.0.0.1:9');
  assert.equal(razorpayConfig({ ...prod, RAZORPAY_KEY_ID: 'rzp_live_abcdef123456' }), null, 'live key refused by default');
  assert.equal(razorpayConfig({ ...prod, RAZORPAY_KEY_ID: 'rzp_live_abcdef123456', RAZORPAY_ALLOW_LIVE: 'true' }).keyId, 'rzp_live_abcdef123456');
  assert.equal(razorpayConfig({ ...prod, RAZORPAY_KEY_ID: 'rzp_live_abcdef123456', RAZORPAY_ALLOW_LIVE: 'true', VERCEL_ENV: 'preview' }), null, 'previews refuse live keys even with opt-in');
});

test('Razorpay evidence: only signed, captured, unrefunded INR payments count', async () => {
  const { razorpay, razorpayConfig } = loader()('frontend/src/lib/wallet/razorpay.ts');
  const g = razorpay(razorpayConfig(BASE_ENV), fakeFetch);
  const hook = (event, entity) => Buffer.from(JSON.stringify({ event, payload: { payment: { entity } } }));
  const body = hook('payment.captured', captured('order_one', 'pay_one'));
  same(g.readWebhook(body, sign(HOOK, body)), { order: 'order_one', payment: 'pay_one', amount: 9900, currency: 'INR' });
  assert.equal(g.readWebhook(body, sign('wrong', body)), null);
  assert.equal(g.readWebhook(body, 'zz'), null);
  assert.equal(g.readWebhook(Buffer.concat([body, Buffer.from(' ')]), sign(HOOK, body)), null, 'body tampering');
  for (const [event, over] of [['payment.failed', {}], ['payment.captured', { status: 'authorized' }], ['payment.captured', { captured: false }],
    ['payment.captured', { currency: 'USD' }], ['payment.captured', { amount_refunded: 1 }], ['payment.captured', { amount: 0 }], ['payment.captured', { order_id: 'x' }]]) {
    const b = hook(event, captured('order_one', 'pay_one', over));
    const r = g.readWebhook(b, sign(HOOK, b));
    assert.ok(r === null || r === 'ignored', `${event} ${JSON.stringify(over)}`);
    assert.notDeepEqual(r && typeof r === 'object' ? r : null, { order: 'order_one', payment: 'pay_one', amount: 9900, currency: 'INR' });
  }
  const other = hook('refund.processed', {});
  assert.equal(g.readWebhook(other, sign(HOOK, other)), 'ignored');

  s.payments.set('pay_one', captured('order_one', 'pay_one'));
  const sig = sign(SECRET, 'order_one|pay_one');
  assert.equal((await g.verify('order_one', 'pay_one', sig)).amount, 9900);
  s.gatewayCalls.length = 0;
  assert.equal(await g.verify('order_one', 'pay_one', 'f'.repeat(64)), null);
  assert.equal(await g.verify('order_two', 'pay_one', sign(SECRET, 'order_two|pay_one')), null, 'refetched payment belongs to another order');
  assert.equal(s.gatewayCalls.length, 1, 'a bad signature never reaches the gateway');
});

test('admin reconcile: credits only what Razorpay reports captured for that order, once, admins only', async () => {
  const R = adminRoute();
  const rec = (body, origin = ORIGIN) => new Request(`${ORIGIN}/api/admin/monetisation/reconcile`, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const ok = { order: 'order_rec1', reason: 'webhook missed' };
  s.orderPayments.set('order_rec1', [captured('order_rec1', 'pay_a', { status: 'authorized', captured: false }), captured('order_rec1', 'pay_b'), captured('order_other', 'pay_c')]);
  s.rpc = async () => 'credited';
  assert.equal((await R.POST(rec(ok), ctx('reconcile'))).status, 401, 'signed-out');
  s.admin = { isAdmin: false, user: { id: U } };
  assert.equal((await R.POST(rec(ok), ctx('reconcile'))).status, 403, 'learners cannot');
  s.admin = { isAdmin: true, user: { id: ADMIN } };
  assert.equal((await R.POST(rec(ok, 'https://evil.example'), ctx('reconcile'))).status, 403);
  assert.equal((await R.POST(rec({ ...ok, reason: 'x' }), ctx('reconcile'))).status, 400, 'a reason is mandatory');
  assert.equal((await R.POST(rec({ ...ok, order: 'nope' }), ctx('reconcile'))).status, 400);
  assert.equal(s.calls.length, 0, 'nothing credited by rejected requests');
  const res = await R.POST(rec(ok), ctx('reconcile'));
  assert.deepEqual([res.status, res.body.result], [200, 'credited']);
  same(s.calls.at(-1), ['dp_wallet_admin_reconcile', { p_actor: ADMIN, p_reason: 'webhook missed', p_order: 'order_rec1', p_payment: 'pay_b', p_amount: 9900, p_currency: 'INR' }]);
  s.rpc = async () => 'already_credited';
  assert.equal((await R.POST(rec(ok), ctx('reconcile'))).status, 200, 'repeating is safe');
  s.calls.length = 0;
  s.orderPayments.set('order_rec2', [captured('order_rec2', 'pay_d', { status: 'authorized', captured: false }), captured('order_rec2', 'pay_e', { amount_refunded: 100 })]);
  assert.equal((await R.POST(rec({ ...ok, order: 'order_rec2' }), ctx('reconcile'))).status, 404, 'no captured payment');
  assert.equal((await R.POST(rec({ ...ok, order: 'order_missing' }), ctx('reconcile'))).status, 503, 'gateway failure is not a credit');
  assert.equal(s.calls.length, 0);
  s.rpc = async () => 'mismatch';
  assert.equal((await R.POST(rec(ok), ctx('reconcile'))).status, 409, 'order unknown to the wallet or amount differs');
  s.rpc = async () => 'forbidden';
  assert.equal((await R.POST(rec(ok), ctx('reconcile'))).status, 403, 'the database rechecks administrator access');
});

test('start gate: no-op when off, fails closed when on', async () => {
  const gate = (env) => loader(env)('frontend/src/lib/wallet/access.ts').requireMockAccess;
  s.rpc = async () => { throw Error('must not be called'); };
  assert.equal(await gate({ NODE_ENV: 'production' })(U, 'mock', T1), null);
  assert.equal(s.calls.length, 0);
  for (const access of ['free', 'admin', 'owned', 'grandfathered']) {
    s.rpc = async () => access;
    assert.equal(await gate(BASE_ENV)(U, 'mock', T1), null, access);
  }
  s.rpc = async () => 'locked';
  const locked = await gate(BASE_ENV)(U, 'afcat', T1);
  assert.equal(locked.status, 402);
  assert.equal(locked.body.wallet, `/dashboard/wallet?unlock=afcat:${T1}`);
  same(s.calls.at(-1), ['dp_wallet_mock_access', { p_user: U, p_engine: 'afcat', p_test: T1, p_buy: false }], 'start never buys');
  for (const bad of ['insufficient', 'weird']) { s.rpc = async () => bad; assert.equal((await gate(BASE_ENV)(U, 'mock', T1)).status, 503); }
  s.rpc = async () => { throw Error('db down'); };
  assert.equal((await gate(BASE_ENV)(U, 'mock', T1)).status, 503);
});

test('wallet state: hidden when off, authenticated, titled, never exposes payment secrets', async () => {
  s.rpc = async () => snapshot();
  assert.equal((await walletRoute({ NODE_ENV: 'production' }).GET(new Request(ORIGIN + '/api/wallet/state'), ctx('state'))).status, 404);
  assert.equal((await walletRoute().GET(null, ctx('other'))).status, 404);
  s.user = null;
  assert.equal((await walletRoute().GET(new Request(ORIGIN + '/api/wallet/state'), ctx('state'))).status, 401);
  s.user = { id: U };
  const res = await walletRoute().GET(new Request(ORIGIN + '/api/wallet/state?product=mock:' + T1), ctx('state'));
  assert.equal(res.status, 200);
  assert.equal(res.body.products[0].title, 'CDS GK Full Mock 01');
  assert.equal(res.body.checkout, true);
  assert.doesNotMatch(JSON.stringify(res.body), new RegExp(`${SECRET}|${HOOK}`));
  same(s.calls[0], ['dp_wallet_snapshot', { p_user: U }]);
  s.rpc = async () => null;
  assert.equal((await walletRoute().GET(new Request(ORIGIN + '/api/wallet/state'), ctx('state'))).status, 404, 'database switch off');
});

test('wallet actions: same-origin, identity from the session, price from the database', async () => {
  s.rpc = async (name) => (name === 'dp_wallet_snapshot' ? snapshot() : name === 'dp_wallet_register_order' ? true : name === 'dp_wallet_claim_signup' ? 'claimed' : 'x');
  const R = walletRoute();
  assert.equal((await R.POST(post('claim', {}, { origin: 'https://evil.example' }), ctx('claim'))).status, 403);
  assert.equal((await R.POST(post('claim', {}, { origin: null }), ctx('claim'))).status, 403);
  assert.equal((await R.POST(post('claim', {}, { headers: { 'sec-fetch-site': 'cross-site' } }), ctx('claim'))).status, 403);
  assert.equal(s.calls.length, 0, 'rejected before touching the wallet');
  assert.equal((await R.POST(post('nope', {}), ctx('nope'))).status, 404);
  s.user = null;
  assert.equal((await R.POST(post('claim', {}), ctx('claim'))).status, 401);
  s.user = { id: U };
  assert.equal((await R.POST(post('claim', { userId: ADMIN }), ctx('claim'))).body.result, 'claimed');
  same(s.calls.at(-1), ['dp_wallet_claim_signup', { p_user: U }], 'a user id in the body is ignored');

  assert.equal((await R.POST(post('unlock', { engine: 'x', testId: T1 }), ctx('unlock'))).status, 400);
  assert.equal((await R.POST(post('unlock', { engine: 'mock', testId: 'nope' }), ctx('unlock'))).status, 400);
  assert.equal((await R.POST(post('unlock', null, { raw: '{bad' }), ctx('unlock'))).status, 400);
  for (const [result, status] of [['purchased', 200], ['owned', 200], ['insufficient', 409], ['free', 404]]) {
    s.rpc = async (n) => (n === 'dp_wallet_snapshot' ? snapshot() : result);
    assert.equal((await R.POST(post('unlock', { engine: 'afcat', testId: T1 }), ctx('unlock'))).status, status, result);
  }
  same(s.calls.at(-1)[1], { p_user: U, p_engine: 'afcat', p_test: T1, p_buy: true });
  assert.equal((await R.POST(post('unlock', null, { raw: 'x'.repeat(5000) }), ctx('unlock'))).status, 413);
});

test('order creation takes the amount from the stored plan, never from the request', async () => {
  s.rpc = async (name) => (name === 'dp_wallet_snapshot' ? snapshot() : true);
  const R = walletRoute();
  const res = await R.POST(post('order', { plan: 'STARTER', amount: 1, amount_paise: 1 }), ctx('order'));
  assert.equal(res.status, 201);
  assert.equal(res.body.amount, 9900);
  assert.equal(res.body.keyId, KEY);
  assert.equal(s.gatewayCalls.length, 1, 'one order created at the gateway');
  same(s.calls.at(-1), ['dp_wallet_register_order', { p_user: U, p_plan: 'STARTER', p_order: 'order_gen1', p_amount: 9900 }]);
  assert.equal((await R.POST(post('order', { plan: 'PRO' }), ctx('order'))).status, 400, 'plan that is not enabled');
  s.rpc = async (name) => (name === 'dp_wallet_snapshot' ? snapshot() : false);
  assert.equal((await R.POST(post('order', { plan: 'STARTER' }), ctx('order'))).status, 409);
  const noPay = walletRoute({ ...BASE_ENV, RAZORPAY_KEY_ID: undefined });
  s.rpc = async () => snapshot();
  assert.equal((await noPay.POST(post('order', { plan: 'STARTER' }), ctx('order'))).status, 503);
});

test('order prefills only the learner\'s own verified e-mail and a clean profile name', async () => {
  s.rpc = async (name) => (name === 'dp_wallet_snapshot' ? snapshot() : true);
  s.user = { id: U, email: 'learner@example.com', user_metadata: { full_name: 'Meta Name' } };
  s.profile = { full_name: '  Asha <b>Rao\u0007  ' };
  const R = walletRoute();
  const res = await R.POST(post('order', { plan: 'STARTER', prefill: { email: 'attacker@example.com' } }), ctx('order'));
  assert.equal(res.status, 201);
  same(res.body.prefill, { email: 'learner@example.com', name: 'Asha bRao' }, 'request body never sets prefill');
  s.profile = null;
  same((await R.POST(post('order', { plan: 'STARTER' }), ctx('order'))).body.prefill, { email: 'learner@example.com', name: 'Meta Name' });
  s.user = { id: U, email: 'not-an-email', user_metadata: {} };
  same((await R.POST(post('order', { plan: 'STARTER' }), ctx('order'))).body.prefill, {}, 'nothing usable, nothing sent');
});

test('rupee hints use the cheapest valid pack and never charge', () => {
  const { cheapestPack, aboutRupees } = loader()('frontend/src/lib/wallet/rupee-hint.ts');
  const plans = [
    { amount_paise: 29900, purchased: 299, promotional: 51 },
    { amount_paise: 9900, purchased: 99, promotional: 11 },
    { amount_paise: 0, purchased: 10, promotional: 0 },
  ];
  const rate = cheapestPack(plans);
  same(rate, { amountPaise: 9900, coins: 110 });
  assert.equal(aboutRupees(30, rate), 'about ₹27');
  assert.equal(aboutRupees(10, rate), 'about ₹9');
  assert.equal(aboutRupees(15, rate), 'about ₹14');
  assert.equal(aboutRupees(0, rate), null);
  assert.equal(aboutRupees(30, null), null);
  assert.equal(cheapestPack([]), null);
});

test('checkout callback credits only a verified payment for the caller\'s own order', async () => {
  const R = walletRoute();
  s.payments.set('pay_one', captured('order_one', 'pay_one'));
  const body = { order: 'order_one', payment: 'pay_one', signature: sign(SECRET, 'order_one|pay_one') };
  let owns = true;
  s.rpc = async (name) => (name === 'dp_wallet_snapshot' ? snapshot() : name === 'dp_wallet_owns_order' ? owns : 'credited');
  assert.equal((await R.POST(post('verify', { ...body, order: 'bad' }), ctx('verify'))).status, 400);
  owns = false;
  assert.equal((await R.POST(post('verify', body), ctx('verify'))).status, 404, 'someone else\'s order');
  owns = true;
  s.gatewayCalls.length = 0;
  assert.equal((await R.POST(post('verify', { ...body, signature: 'f'.repeat(64) }), ctx('verify'))).status, 400);
  assert.equal(s.gatewayCalls.length, 0);
  const ok = await R.POST(post('verify', body), ctx('verify'));
  assert.equal(ok.status, 200);
  same(s.calls.at(-1), ['dp_wallet_credit_captured', { p_order: 'order_one', p_payment: 'pay_one', p_amount: 9900, p_currency: 'INR' }],
    'amount and currency come from the gateway, not the browser');
  s.payments.set('pay_one', captured('order_one', 'pay_one', { status: 'failed', captured: false }));
  assert.equal((await R.POST(post('verify', body), ctx('verify'))).status, 400, 'a failed payment never credits');
  s.payments.set('pay_one', captured('order_one', 'pay_one'));
  s.rpc = async (name) => (name === 'dp_wallet_snapshot' ? snapshot() : name === 'dp_wallet_owns_order' ? true : 'mismatch');
  assert.equal((await R.POST(post('verify', body), ctx('verify'))).status, 409);
});

test('webhook: the signature over the raw body is the only credential', async () => {
  const R = walletRoute();
  s.rpc = async () => 'credited';
  const event = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: captured('order_one', 'pay_one') } } });
  const hook = (raw, sig = sign(HOOK, raw)) => new Request(`${ORIGIN}/api/wallet/webhook`, { method: 'POST', headers: { 'x-razorpay-signature': sig }, body: raw });
  s.user = null; // no session, no origin: this is Razorpay calling
  assert.equal((await R.POST(hook(event, sign('wrong', event)), ctx('webhook'))).status, 400);
  assert.equal((await R.POST(hook(event + ' ', sign(HOOK, event)), ctx('webhook'))).status, 400);
  assert.equal((await R.POST(hook(event), ctx('webhook'))).status, 200, 'correctly signed');
  assert.equal(s.calls.filter(([n]) => n === 'dp_wallet_credit_captured').length, 1);
  const failed = JSON.stringify({ event: 'payment.failed', payload: { payment: { entity: captured('order_one', 'pay_one', { status: 'failed', captured: false }) } } });
  const before = s.calls.length;
  assert.equal((await R.POST(hook(failed), ctx('webhook'))).body.result, 'ignored');
  assert.equal(s.calls.length, before);
  assert.equal((await R.POST(hook('x'.repeat(300000)), ctx('webhook'))).status, 413);
  s.rpc = async () => 'already_credited';
  assert.equal((await R.POST(hook(event), ctx('webhook'))).body.result, 'already_credited', 'replays are harmless');
  s.rpc = async () => 'mismatch';
  assert.equal((await R.POST(hook(event), ctx('webhook'))).status, 200, 'unknown payments get a 200 so Razorpay stops retrying');
  assert.equal((await walletRoute({ ...BASE_ENV, RAZORPAY_WEBHOOK_SECRET: undefined }).POST(hook(event), ctx('webhook'))).status, 503);
});

test('admin API: database admins only, same-origin, audited identity comes from the session', async () => {
  const R = adminRoute();
  const adminPost = (action, body, origin = ORIGIN) => new Request(`${ORIGIN}/api/admin/monetisation/${action}`, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const adjust = { userId: U, purchased: 10, promotional: 0, reason: 'goodwill', reference: 'adj-12345', actor: U };
  assert.equal((await R.GET(null, ctx('summary'))).status, 401);
  s.admin = { isAdmin: false, user: { id: U } };
  assert.equal((await R.GET(null, ctx('summary'))).status, 403);
  assert.equal((await R.POST(adminPost('adjust', adjust), ctx('adjust'))).status, 403);
  s.admin = { isAdmin: true, user: { id: ADMIN } };
  assert.equal((await R.POST(adminPost('adjust', adjust, 'https://evil.example'), ctx('adjust'))).status, 403);
  assert.equal((await R.POST(adminPost('adjust', { ...adjust, reason: 'x' }), ctx('adjust'))).status, 400, 'a reason is mandatory');
  assert.equal((await R.POST(adminPost('adjust', { ...adjust, purchased: 1.5 }), ctx('adjust'))).status, 400);
  assert.equal((await R.POST(adminPost('adjust', { ...adjust, purchased: 10 ** 9 }), ctx('adjust'))).status, 400);
  assert.equal((await R.POST(adminPost('adjust', { ...adjust, reference: 'bad ref!' }), ctx('adjust'))).status, 400);
  assert.equal(s.calls.length, 0);
  s.rpc = async () => 'adjusted';
  assert.equal((await R.POST(adminPost('adjust', adjust), ctx('adjust'))).status, 200);
  assert.equal(s.calls.at(-1)[1].p_actor, ADMIN, 'the actor is the verified admin, whatever the body says');
  s.rpc = async () => 'insufficient';
  assert.equal((await R.POST(adminPost('adjust', adjust), ctx('adjust'))).status, 409);
  s.rpc = async () => 'refunded';
  assert.equal((await R.POST(adminPost('refund', { userId: U, engine: 'mock', testId: T1, reason: 'defect' }), ctx('refund'))).status, 200);
  assert.equal((await R.POST(adminPost('refund', { userId: U, engine: 'nope', testId: T1, reason: 'defect' }), ctx('refund'))).status, 400);
  s.rpc = async () => 'reversed';
  assert.equal((await R.POST(adminPost('reverse', { order: 'order_abc1', reason: 'chargeback' }), ctx('reverse'))).status, 200);
  assert.equal((await R.POST(adminPost('reverse', { order: 'abc', reason: 'chargeback' }), ctx('reverse'))).status, 400);
  s.rpc = async () => 'ok';
  const product = { engine: 'mock', testId: T1, active: true, paidFrom: '2026-12-20T00:00:00Z', reason: 'launch' };
  assert.equal((await R.POST(adminPost('product', product), ctx('product'))).status, 200);
  assert.equal(s.calls.at(-1)[1].p_paid_from, '2026-12-20T00:00:00.000Z');
  assert.equal((await R.POST(adminPost('product', { ...product, paidFrom: 'soon' }), ctx('product'))).status, 400);
  assert.equal((await R.POST(adminPost('nope', product), ctx('nope'))).status, 404);
  assert.equal((await adminRoute({ NODE_ENV: 'production' }).GET(null, ctx('summary'))).status, 404, 'off means absent');
});


test('funded learners can confirm and start a locked full mock in either engine', async () => {
  for (const engine of ['mock', 'afcat']) {
    const { client, start, options, calls, state } = learnerStart(engine, { coins: 40 });
    const result = await client.startWithWallet(start, options, message => {
      assert.match(message, /Use 40 coins.*Test paper/);
      return true;
    });
    assert.equal(result.kind, 'started');
    assert.equal(result.value.sessionId, 'test-session');
    same(calls, ['start', 'state', 'unlock', 'walletChanged', 'start']);
    assert.equal(state.balance, 0);
    const retake = await client.startWithWallet(start, options, () => assert.fail('no charge on retake'));
    assert.equal(retake.kind, 'started');
    assert.equal(calls.filter(x => x === 'unlock').length, 1);
  }
});
test('short balance, missing consent and changed balance do not take coins', async () => {
  const low = learnerStart('mock', { coins: 39 });
  const result = await low.client.startWithWallet(low.start, low.options, () => assert.fail('should not prompt when short'));
  assert.equal(result.href, '/dashboard/wallet?unlock=mock:' + T1 + '#recharge-h');
  same(low.calls, ['start', 'state']);
  const cancelled = learnerStart('mock', { coins: 50 });
  assert.equal((await cancelled.client.startWithWallet(cancelled.start, cancelled.options, () => false)).kind, 'cancelled');
  same(cancelled.calls, ['start', 'state']);
  assert.equal(cancelled.state.balance, 50);
  const race = learnerStart('afcat', { coins: 50, insufficient: true });
  assert.equal((await race.client.startWithWallet(race.start, race.options, () => true)).kind, 'recharge');
  same(race.calls, ['start', 'state', 'unlock']);
  assert.equal(race.state.balance, 50);
});
test('an already-owned or grandfathered mock never makes an unlock call', async () => {
  for (const access of ['owned', 'grandfathered', 'admin']) {
    const ref = learnerStart('mock', { coins: 100, access });
    assert.equal((await ref.client.startWithWallet(ref.start, ref.options, () => assert.fail('no new purchase'))).kind, 'started');
    same(ref.calls, ['start']);
    assert.equal(ref.state.balance, 100);
  }
});
test('after a successful unlock, a session error does not charge again', async () => {
  const ref = learnerStart('mock', { coins: 50, failAfterUnlock: true });
  await assert.rejects(ref.client.startWithWallet(ref.start, ref.options, () => true), /mock is unlocked.*won’t be charged twice/);
  assert.equal(ref.state.balance, 10);
  assert.equal((await ref.client.startWithWallet(ref.start, ref.options, () => assert.fail('already paid'))).kind, 'started');
  assert.equal(ref.calls.filter(x => x === 'unlock').length, 1);
});
function learnerStart(engine, { coins, access = 'locked', insufficient = false, failAfterUnlock = false }) {
  const calls = [], state = { balance: coins, access };
  const options = { engine, test_id: T1, title: 'Test paper' };
  const client = createLoader({ react: {} }, { AbortSignal, Event, window: { dispatchEvent: () => calls.push('walletChanged') },
    fetch: async (url, init) => {
      if (url.startsWith('/api/wallet/state')) {
        calls.push('state');
        return { status: 200, ok: true, json: async () => ({ balance: { purchased: state.balance, promotional: 0 }, products: [{ ...options, access: state.access, coin_price: 40 }] }) };
      }
      assert.equal(url, '/api/wallet/unlock');
      assert.equal(init.method, 'POST');
      same(JSON.parse(init.body), { testId: T1, engine });
      calls.push('unlock');
      if (insufficient) return { status: 409, ok: false, json: async () => ({ result: 'insufficient' }) };
      state.balance -= 40;
      state.access = 'owned';
      return { status: 200, ok: true, json: async () => ({ result: 'purchased' }) };
    },
  })('frontend/src/lib/wallet/client.ts');
  return { client, calls, options, state, start: async () => {
    calls.push('start');
    if (state.access === 'locked') throw new client.WalletRequiredError('Locked', '/dashboard/wallet?unlock=' + engine + ':' + T1);
    if (failAfterUnlock) { failAfterUnlock = false; throw new Error('Temporary session error'); }
    return { sessionId: 'test-session' };
  } };
}

test('production recharge is closed unless explicitly public or assigned to the verified canary account', async () => {
  const env = { ...BASE_ENV, NODE_ENV: 'production', VERCEL_ENV: 'production',
    RAZORPAY_KEY_ID: 'rzp_live_abcdef123456', RAZORPAY_ALLOW_LIVE: 'true',
    RAZORPAY_API_ORIGIN: undefined };
  s.rpc = async (name) => name === 'dp_wallet_snapshot' ? snapshot() :
    name === 'dp_wallet_register_order' ? true : 'credited';
  const order = () => post('order', { plan: 'STARTER' });
  const ctxState = ctx('state');
  const event = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: captured('order_one', 'pay_one') } } });
  const webhook = () => post('webhook', null, { raw: event, origin: null, headers: { 'x-razorpay-signature': sign(HOOK, event) } });
  const closed = walletRoute(env);
  assert.equal((await closed.GET(new Request(ORIGIN), ctxState)).body.checkout, false);
  assert.equal((await closed.POST(order(), ctx('order'))).status, 503);
  assert.equal(s.gatewayCalls.length, 0);
  assert.equal((await closed.POST(webhook(), ctx('webhook'))).body.result, 'credited');
  assert.equal(s.gatewayCalls.length, 0, 'signed delivery does not issue a gateway request');

  const canary = walletRoute({ ...env, RAZORPAY_LIVE_CANARY_USER_ID: ADMIN });
  assert.equal((await canary.GET(new Request(ORIGIN), ctxState)).body.checkout, false);
  assert.equal((await canary.POST(order(), ctx('order'))).status, 503);
  s.user = { id: ADMIN };
  assert.equal((await canary.GET(new Request(ORIGIN), ctxState)).body.checkout, true);
  assert.equal((await canary.POST(order(), ctx('order'))).status, 201);
  s.user = { id: U };
  const open = walletRoute({ ...env, RAZORPAY_LIVE_CHECKOUT_ENABLED: 'true' });
  assert.equal((await open.GET(new Request(ORIGIN), ctxState)).body.checkout, true);
  assert.equal((await open.POST(order(), ctx('order'))).status, 201);
  const preview = walletRoute({ ...env, VERCEL_ENV: 'preview', RAZORPAY_LIVE_CHECKOUT_ENABLED: 'true' });
  assert.equal((await preview.POST(order(), ctx('order'))).status, 503);
});


test('recharge-only wallet advertises no welcome claim and cannot grant coins', async () => {
  s.rpc = async (name) => {
    assert.equal(name, 'dp_wallet_snapshot', 'disabled claim must never call the grant RPC');
    return snapshot({ signup_bonus_coins: 30 });
  };
  const r = walletRoute({ ...BASE_ENV, DP_WALLET_WELCOME_CLAIMS_DISABLED: 'true' });
  const state = await r.GET(new Request(ORIGIN + '/api/wallet/state'), ctx('state'));
  assert.equal(state.status, 200);
  assert.equal(state.body.welcome_claim_available, false);
  assert.equal(state.body.checkout, true, 'checkout and welcome flags are independent');
  const claim = await r.POST(post('claim'), ctx('claim'));
  assert.equal(claim.status, 403);
  assert.equal(claim.body.result, 'disabled');
  assert.equal(s.calls.some(([action]) => action === 'dp_wallet_claim_signup'), false);
});

test('normal wallet keeps the 30-coin claim and lets the database enforce one grant', async () => {
  s.rpc = async (name) => name === 'dp_wallet_snapshot'
    ? snapshot({ signup_bonus_coins: 30 })
    : s.calls.filter(([action]) => action === 'dp_wallet_claim_signup').length === 1 ? 'claimed' : 'already_claimed';
  const r = walletRoute(BASE_ENV);
  const state = await r.GET(new Request(ORIGIN + '/api/wallet/state'), ctx('state'));
  assert.equal(state.body.welcome_claim_available, true);
  assert.equal(state.body.signup_bonus_coins, 30);
  assert.equal((await r.POST(post('claim'), ctx('claim'))).body.result, 'claimed');
  assert.equal((await r.POST(post('claim'), ctx('claim'))).body.result, 'already_claimed');
});

test('wallet screen hides the claim CTA only when grants are paused or already claimed', () => {
  const react = require('../../frontend/node_modules/react');
  const { renderToStaticMarkup } = require('../../frontend/node_modules/react-dom/server');
  const render = (wallet) => {
    let stateIndex = 0;
    const load = createLoader({
      react: { ...react, useState: (initial) => [stateIndex++ === 0 ? wallet : initial, () => {}], useEffect: () => {},
        useRef: (initial) => ({ current: initial }), useCallback: (fn) => fn },
      'next/navigation': { useSearchParams: () => new URLSearchParams() },
      'next/link': ({ children, ...props }) => react.createElement('a', props, children),
      'lucide-react': { ArrowLeft: () => null, ChevronDown: () => null, Coins: () => null, Mail: () => null },
    });
    const View = load('frontend/src/app/dashboard/wallet/wallet-client.tsx').default;
    return renderToStaticMarkup(react.createElement(View));
  };
  const normal = render(snapshot({ signup_bonus_coins: 30, welcome_claim_available: true, checkout: false }));
  assert.match(normal, /<button[^>]*id="claim-welcome-coins"[^>]*>Claim your 30 welcome coins<\/button>/);
  assert.match(normal, /href="\/mock-tests"[^>]*> Back to mocks<\/a>/);
  assert.match(normal, /What your coins unlock/);
  assert.match(normal, /Sectional test · 25 questions[\s\S]*?10 coins/);
  assert.match(normal, /Sectional test · 50 questions[\s\S]*?15 coins/);
  assert.match(normal, /Transaction history/);
  const paymentOnly = render(snapshot({ signup_bonus_coins: 30, welcome_claim_available: false, checkout: true }));
  assert.doesNotMatch(paymentOnly, /<button[^>]*id="claim-welcome-coins"/);
  assert.match(paymentOnly, /Welcome coins aren’t available in this payment-only preview\./);
  const claimed = render(snapshot({ signup_bonus_coins: 30, welcome_claim_available: true, signup_claimed: true }));
  assert.doesNotMatch(claimed, /<button[^>]*id="claim-welcome-coins"/);
});


test('wallet default, summary, prior access and focused checkout never disclose the whole catalogue', async () => {
  const extra = '00000000-0000-4000-8000-000000000159';
  const owned = '00000000-0000-4000-8000-000000000160';
  const grandfathered = '00000000-0000-4000-8000-000000000161';
  const admin = '00000000-0000-4000-8000-000000000162';
  s.rpc = async () => snapshot({ products:[
    {engine:'mock',test_id:T1,coin_price:40,access:'locked'},
    {engine:'mock',test_id:extra,coin_price:40,access:'locked'},
    {engine:'mock',test_id:owned,coin_price:40,access:'owned'},
    {engine:'afcat',test_id:grandfathered,coin_price:40,access:'grandfathered'},
    {engine:'mock',test_id:admin,coin_price:40,access:'admin'},
  ], ledger:[{id:1,kind:'purchase'}] });
  const R=walletRoute(), get=(q)=>R.GET(new Request(ORIGIN+'/api/wallet/state'+q),ctx('state'));
  const generic=await get('');
  assert.equal(generic.status,200); same(generic.body.products,[]); same(generic.body.ledger,[{id:1,kind:'purchase'}]);
  const prior=await get('?scope=owned');
  assert.equal(prior.status,200); same(prior.body.products.map(p=>p.test_id),[owned,grandfathered]);
  const simple=await get('?scope=summary');
  assert.equal(simple.status,200); same(simple.body.products,[]);same(simple.body.ledger,[]);
  assert.doesNotMatch(JSON.stringify(simple.body),new RegExp(extra));
  const one=await get('?product='+encodeURIComponent('mock:'+T1));
  assert.equal(one.status,200);assert.equal(one.body.products.length,1);assert.equal(one.body.products[0].test_id,T1);
  for (const other of [extra, owned, grandfathered, admin]) assert.doesNotMatch(JSON.stringify(one.body), new RegExp(other));
  assert.equal((await get('?product=invalid')).status,400);
});

// ---- 27 Dec: welcome coins at setup, and a log line for checkouts that end without a payment ----

test('welcome grant: claims once at setup through the existing RPC, reports the coins, never throws', async () => {
  const { grantWelcomeCoins } = loader()('frontend/src/lib/wallet/welcome-grant.ts');
  const rpc = async (name, args) => { s.calls.push([name, args]); return s.rpc(name, args); };
  s.rpc = async (name) => (name === 'dp_wallet_claim_signup' ? 'claimed' : { signup_bonus_coins: 30 });
  same(await grantWelcomeCoins(U, rpc, BASE_ENV), { coins: 30 });
  same(s.calls.map(([n, a]) => [n, a.p_user]), [['dp_wallet_claim_signup', U], ['dp_wallet_snapshot', U]]);
  for (const result of ['already_claimed', 'duplicate_identity', 'not_eligible', 'disabled']) {
    s.rpc = async () => result;
    assert.equal(await grantWelcomeCoins(U, rpc, BASE_ENV), null, result + ' grants nothing new');
  }
  s.rpc = async () => { throw Error('db down'); };
  assert.equal(await grantWelcomeCoins(U, rpc, BASE_ENV), null, 'a wallet failure never fails setup');
  s.rpc = async (name) => { if (name === 'dp_wallet_snapshot') throw Error('read failed'); return 'claimed'; };
  same(await grantWelcomeCoins(U, rpc, BASE_ENV), { coins: 0 }, 'granted even when the amount cannot be read');
  s.calls = []; s.rpc = async () => 'claimed';
  assert.equal(await grantWelcomeCoins(U, rpc, { ...BASE_ENV, DP_WALLET_ENABLED: 'false' }), null);
  assert.equal(await grantWelcomeCoins(U, rpc, { ...BASE_ENV, DP_WALLET_WELCOME_CLAIMS_DISABLED: 'true' }), null);
  assert.equal(s.calls.length, 0, 'no RPC while the wallet or the welcome grant is switched off');
});

test('checkout_end: logs the learner\'s own ended checkout with Razorpay codes only', async () => {
  const lines = [];
  const R = createLoader(mocks(), { process: { env: BASE_ENV }, Buffer, AbortSignal, fetch: fakeFetch, setTimeout,
    console: { ...console, info: (l) => lines.push(JSON.parse(l)) } })('frontend/src/app/api/wallet/[action]/route.ts');
  s.rpc = async (name) => (name === 'dp_wallet_snapshot' ? snapshot() : name === 'dp_wallet_owns_order' ? true : null);
  let res = await R.POST(post('checkout_end', { order: 'order_abc123', stage: 'dismissed' }), ctx('checkout_end'));
  assert.equal(res.status, 200);
  res = await R.POST(post('checkout_end', { order: 'order_abc123', stage: 'payment_failed', code: 'BAD_REQUEST_ERROR',
    reason: 'payment_failed', source: 'bank', step: 'payment_authorization', description: 'Card ending 4242 declined', email: 'x@y.z' }), ctx('checkout_end'));
  assert.equal(res.status, 200);
  same(lines, [
    { event: 'wallet_checkout_end', order: 'order_abc123', stage: 'dismissed' },
    { event: 'wallet_checkout_end', order: 'order_abc123', stage: 'payment_failed', code: 'BAD_REQUEST_ERROR', reason: 'payment_failed', source: 'bank', step: 'payment_authorization' },
  ], 'descriptions and anything personal are dropped');
  assert.equal((await R.POST(post('checkout_end', { order: 'nope', stage: 'dismissed' }), ctx('checkout_end'))).status, 400);
  assert.equal((await R.POST(post('checkout_end', { order: 'order_abc123', stage: 'paid' }), ctx('checkout_end'))).status, 400);
  assert.equal((await R.POST(post('checkout_end', { order: 'order_abc123', stage: 'dismissed' }, { origin: 'https://evil.example' }), ctx('checkout_end'))).status, 403);
  s.rpc = async (name) => (name === 'dp_wallet_snapshot' ? snapshot() : false);
  assert.equal((await R.POST(post('checkout_end', { order: 'order_other', stage: 'dismissed' }), ctx('checkout_end'))).status, 404, 'another learner\'s order');
  s.user = null;
  assert.equal((await R.POST(post('checkout_end', { order: 'order_abc123', stage: 'dismissed' }), ctx('checkout_end'))).status, 401);
  assert.equal(lines.length, 2, 'refused requests log nothing');
});

test('failed payment notice shows Razorpay\'s plain description and a way forward', () => {
  const { failedPaymentNotice, failureCodes } = loader()('frontend/src/lib/wallet/checkout-event.ts');
  assert.match(failedPaymentNotice({ error: { description: 'Your payment was declined by the bank.' } }), /^The payment didn’t go through: Your payment was declined by the bank\. You can try again/);
  assert.equal(failedPaymentNotice({ error: { description: '<script>alert(1)</script>' } }).includes('<'), false);
  assert.match(failedPaymentNotice(undefined), /^The payment didn’t go through\. You can try again/);
  same(failureCodes({ error: { code: 'GATEWAY_ERROR', step: 'payment authorization', metadata: { payment_id: 'pay_1' } } }), { code: 'GATEWAY_ERROR' });
});
