// Acceptance tests for supabase/pending/monetisation/wallet.sql on a REAL PostgreSQL server
// (not PGlite): separate roles, real concurrent sessions, real grants and triggers.
// Starts a throwaway cluster that listens on a unix socket only. Needs PostgreSQL server binaries.
//   node --test scripts/monetisation/wallet-pg.test.mjs
// Skips when binaries are missing, unless DP_REQUIRE_PG=1 (CI sets it).
import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {execFile, execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, chmodSync, chownSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';

const run = promisify(execFile);
const SQL = readFileSync(new URL('../../supabase/pending/monetisation/wallet.sql', import.meta.url), 'utf8');
const CATALOGUE_AND_RECOVERY_SQL = readFileSync(new URL('../../supabase/pending/monetisation/wallet-catalogue-and-recovery.sql', import.meta.url), 'utf8');
const bin = (() => {
  if (process.env.DP_PG_BIN) return process.env.DP_PG_BIN;
  const root = '/usr/lib/postgresql';
  if (!existsSync(root)) return null;
  const v = readdirSync(root).sort((a, b) => Number(b) - Number(a)).find((d) => existsSync(join(root, d, 'bin', 'initdb')));
  return v ? join(root, v, 'bin') : null;
})();
const skip = !bin && process.env.DP_REQUIRE_PG !== '1' ? 'PostgreSQL server binaries not found' : false;
if (!bin && process.env.DP_REQUIRE_PG === '1') throw new Error('DP_REQUIRE_PG=1 but no PostgreSQL binaries found');

const asRoot = typeof process.getuid === 'function' && process.getuid() === 0;
const as = (cmd, args) => (asRoot ? ['runuser', ['-u', 'pgtest', '--', cmd, ...args]] : [cmd, args]);
let dir, sock;
const U = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const ADMIN = U(1), A = U(2), B = U(3), C = U(4), D = U(5), E = U(6), F = U(7);
const M1 = U(101), M2 = U(102), M3 = U(103), AF = U(201);

async function q(sql, role = 'service_role') {
  const {stdout} = await run('psql', ['-h', sock, '-U', 'postgres', '-d', 'wallet', '-At', '-v', 'ON_ERROR_STOP=1',
    '-c', role ? `set role ${role}; ${sql}` : sql]);
  return stdout.trim().split('\n').pop();
}
const fails = async (sql, role = 'service_role') => {
  try { await q(sql, role); } catch (e) { return String(e.stderr || e.message); }
  throw new Error('expected failure: ' + sql);
};
const bal = async (id) => (await q(`select purchased||'/'||promotional from dp_wallet.wallets where user_id='${id}'`, null)) || '0/0';
const access = (u, t, buy = false, engine = 'mock') => q(`select public.dp_wallet_mock_access('${u}','${engine}','${t}',${buy})`);
const claim = (u) => q(`select public.dp_wallet_claim_signup('${u}')`);
const order = (u, o, plan = 'STARTER', amt = 9900) => q(`select public.dp_wallet_register_order('${u}','${plan}','${o}',${amt})`);
const credit = (o, p = 'pay_' + o.slice(6), amt = 9900, cur = 'INR') => q(`select public.dp_wallet_credit_captured('${o}','${p}',${amt},'${cur}')`);
const recharge = async (u, o, plan = 'STARTER', amt = 9900) => { assert.equal(await order(u, o, plan, amt), 't'); return credit(o, 'pay_' + o.slice(6), amt); };

before(async () => {
  if (skip) return;
  dir = mkdtempSync(join(tmpdir(), 'dp-pg-'));
  if (asRoot) { chmodSync(dir, 0o777); }
  const data = join(dir, 'data');
  sock = join(dir, 's');
  execFileSync('mkdir', ['-p', sock]);
  if (asRoot) execFileSync('chown', ['-R', 'pgtest', dir]);
  const [c1, a1] = as(join(bin, 'initdb'), ['-D', data, '-A', 'trust', '-U', 'postgres']);
  execFileSync(c1, a1, {stdio: 'ignore'});
  const [c2, a2] = as(join(bin, 'pg_ctl'), ['-D', data, '-w', '-l', join(dir, 'log'), '-o',
    `-c listen_addresses= -c unix_socket_directories=${sock} -c fsync=off -c max_connections=100`, 'start']);
  execFileSync(c2, a2, {stdio: 'ignore'});
  await run('psql', ['-h', sock, '-U', 'postgres', '-c', 'create database wallet']);
  await q(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin;
    grant anon, authenticated, service_role to postgres;
    create schema auth;
    create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz);
    create table public.profiles(id uuid primary key references auth.users, onboarding_completed boolean, role text not null default 'student');
    create table public.mock_tests(id uuid primary key, status text not null);
    create table public.mock_sessions(user_id uuid, test_id uuid, started_at timestamptz not null default now());
    create table public.afcat_tests(id uuid primary key, status text not null, kind text not null);
    create table public.afcat_sessions(user_id uuid, test_id uuid, started_at timestamptz not null default now());
    -- Supabase grants new public functions to the API roles by default; the SQL must undo that.
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
    insert into auth.users values
      ('${ADMIN}','founder@example.com',now()),('${A}','a.s+one@gmail.com',now()),('${B}','as@gmail.com',now()),
      ('${C}','c@example.com',now()),('${D}','d@example.com',now()),('${E}','e@example.com',null),('${F}','f@example.com',now());
    insert into public.profiles values ('${ADMIN}',true,'admin'),('${A}',true,'student'),('${B}',true,'student'),
      ('${C}',true,'student'),('${D}',true,'student'),('${E}',true,'student'),('${F}',false,'student');
    insert into public.mock_tests values ('${M1}','PUBLISHED'),('${M2}','PUBLISHED'),('${M3}','DRAFT');
    insert into public.afcat_tests values ('${AF}','PUBLISHED','FULL_MOCK');
  `, null);
  await q(SQL, null);
  await q(CATALOGUE_AND_RECOVERY_SQL, null);
});
after(async () => {
  if (skip || !dir) return;
  const [c, a] = as(join(bin, 'pg_ctl'), ['-D', join(dir, 'data'), '-m', 'immediate', 'stop']);
  try { execFileSync(c, a, {stdio: 'ignore'}); } catch { /* already stopped */ }
  rmSync(dir, {recursive: true, force: true});
});

test('ships disabled: every operation is a no-op until an operator enables it', {skip}, async () => {
  assert.equal(await claim(A), 'disabled');
  assert.equal(await access(A, M1, true), 'free');
  assert.equal(await order(A, 'order_off'), 'f');
  assert.equal(await credit('order_off'), 'disabled');
  assert.equal(await q('select public.dp_wallet_snapshot(\'' + A + '\') is null'), 't');
  assert.equal(await q(`select count(*) from dp_wallet.recharge_plans where enabled`, null), '0');
});

test('API roles cannot reach the wallet; service_role reaches functions but not tables', {skip}, async () => {
  for (const role of ['anon', 'authenticated']) {
    assert.match(await fails(`select public.dp_wallet_claim_signup('${A}')`, role), /permission denied/);
    assert.match(await fails(`select public.dp_wallet_admin_adjust('${ADMIN}','${A}',5,0,'abcde','r1')`, role), /permission denied/);
    assert.match(await fails(`select * from dp_wallet.wallets`, role), /permission denied/);
    assert.match(await fails(`update dp_wallet.wallets set purchased = 9999`, role), /permission denied/);
  }
  assert.match(await fails(`select * from dp_wallet.ledger`), /permission denied/);
  assert.match(await fails(`insert into dp_wallet.wallets(user_id) values ('${A}')`), /permission denied/);
  assert.equal(await q(`select has_function_privilege('service_role','public.dp_wallet_snapshot(uuid)','execute')`, null), 't');
  assert.equal(await q(`select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='dp_wallet' and has_function_privilege('service_role',p.oid,'execute')`, null), '0');
});

test('operator enables the wallet; signup bonus is once-only and identity-protected', {skip}, async () => {
  await q(`update dp_wallet.settings set enabled = true; update dp_wallet.recharge_plans set enabled = true`, null);
  assert.equal(await claim(F), 'not_eligible', 'must be onboarded');
  assert.equal(await claim(E), 'not_eligible', 'must have a confirmed e-mail');
  assert.equal(await claim(U(99)), 'not_eligible', 'unknown user');
  const first = await Promise.all([claim(A), claim(A), claim(A), claim(A)]);
  assert.equal(first.filter((x) => x === 'claimed').length, 1);
  assert.equal(first.filter((x) => x === 'already_claimed').length, 3);
  assert.equal(await bal(A), '0/50');
  assert.equal(await claim(B), 'duplicate_identity', 'a.s+one@gmail.com and as@gmail.com are one person');
  assert.equal(await bal(B), '0/0');
  assert.equal(await claim(C), 'claimed');
  assert.equal(await q(`select count(*) from dp_wallet.ledger where kind='signup'`, null), '2');
});

test('recharge credits exactly once per verified payment, even under concurrency', {skip}, async () => {
  assert.equal(await order(C, 'order_bad', 'POPULAR', 9900), 'f', 'amount must match the server-side plan');
  assert.equal(await order(C, 'order_bad', 'NOPE', 9900), 'f');
  assert.equal(await order(C, 'bad order', 'STARTER', 9900).catch(() => 'rejected'), 'rejected');
  assert.equal(await order(C, 'order_one'), 't');
  assert.equal(await order(C, 'order_one'), 'f', 'order ids are unique');
  assert.equal(await credit('order_one', 'pay_one', 1), 'mismatch');
  assert.equal(await credit('order_one', 'pay_one', 9900, 'USD'), 'mismatch');
  assert.equal(await credit('order_missing'), 'mismatch');
  const racers = await Promise.all(Array.from({length: 12}, () => credit('order_one', 'pay_one')));
  assert.equal(racers.filter((x) => x === 'credited').length, 1);
  assert.equal(racers.filter((x) => x === 'already_credited').length, 11);
  assert.equal(await credit('order_one', 'pay_different'), 'mismatch', 'a second payment id cannot re-credit');
  assert.equal(await bal(C), '99/61');
  assert.equal(await order(C, 'order_two'), 't');
  assert.equal(await credit('order_two', 'pay_one'), 'mismatch', 'a payment id cannot fund two orders');
  assert.equal(await bal(C), '99/61');
});

test('full-mock purchase: promotional first, owned for good, no overdraft under concurrency', {skip}, async () => {
  await q(`select public.dp_wallet_admin_set_product('${ADMIN}','mock','${M1}', now() - interval '1 minute', true, 'launch M1');
           select public.dp_wallet_admin_set_product('${ADMIN}','mock','${M2}', now() - interval '1 minute', true, 'launch M2')`);
  assert.equal(await q(`select public.dp_wallet_admin_set_product('${ADMIN}','mock','${M3}', now(), true, 'draft')`), 'unknown_test');
  assert.equal(await q(`select public.dp_wallet_admin_set_product('${C}','mock','${M1}', now(), true, 'x')`), 'forbidden');
  assert.equal(await access(D, M1), 'locked');
  assert.equal(await access(D, M1, true), 'insufficient');
  assert.equal(await access(C, M1), 'locked');
  const buys = await Promise.all([access(C, M1, true), access(C, M1, true), access(C, M1, true)]);
  assert.equal(buys.filter((x) => x === 'purchased').length, 1);
  assert.equal(buys.filter((x) => x === 'owned').length, 2);
  assert.equal(await bal(C), '99/21', '40 coins taken from promotional first');
  assert.equal(await access(C, M1), 'owned');
  assert.equal(await access(C, M2, true), 'purchased');
  assert.equal(await bal(C), '80/0', '21 promotional + 19 purchased');
  assert.equal(await q(`select count(*) from dp_wallet.ledger where user_id='${C}' and kind='purchase'`, null), '2');
});

test('grandfathering, admin access and not-yet-paid products', {skip}, async () => {
  await q(`insert into public.mock_sessions values ('${D}','${M1}', now() - interval '1 day'),('${D}','${M2}', now())`, null);
  assert.equal(await access(D, M1), 'grandfathered', 'session before paid_from');
  assert.equal(await access(D, M2), 'locked', 'session after paid_from does not count');
  assert.equal(await access(D, M1, true), 'owned', 'grandfathering is stored as an entitlement');
  assert.equal(await bal(D), '0/0');
  assert.equal(await access(ADMIN, M1, true), 'admin');
  assert.equal(await q(`select count(*) from dp_wallet.ledger where user_id='${ADMIN}'`, null), '0');
  assert.equal(await q(`select count(*) from dp_wallet.entitlements where user_id='${ADMIN}'`, null), '0');
  await q(`select public.dp_wallet_admin_set_product('${ADMIN}','mock','${M2}', now() + interval '7 days', true, 'announce later')`);
  assert.equal(await access(D, M2), 'free', 'not paid yet');
  await q(`select public.dp_wallet_admin_set_product('${ADMIN}','mock','${M2}', now() - interval '1 minute', false, 'switched off')`);
  assert.equal(await access(D, M2), 'free', 'inactive products are free');
  await q(`select public.dp_wallet_admin_set_product('${ADMIN}','mock','${M2}', now() - interval '1 minute', true, 'relaunch')`);
  assert.equal(await access(D, M2), 'locked');
});

test('AFCAT full mock uses the same wallet, grandfathering and ownership', {skip}, async () => {
  assert.equal(await q(`select public.dp_wallet_admin_set_product('${ADMIN}','afcat','${AF}', now() - interval '1 minute', true, 'launch AFCAT')`), 'ok');
  await q(`insert into public.afcat_sessions values ('${D}','${AF}', now() - interval '2 days')`, null);
  assert.equal(await access(D, AF, false, 'afcat'), 'grandfathered');
  assert.equal(await access(C, AF, false, 'afcat'), 'locked');
  assert.equal(await access(C, M1, false, 'afcat'), 'free', 'engine namespaces do not collide');
  assert.equal(await access(C, AF, true, 'afcat'), 'purchased');
  assert.equal(await bal(C), '40/0');
  assert.equal(await access(C, AF, true, 'afcat'), 'owned');
});

test('stress: parallel purchases and recharges never overdraw and always reconcile to the ledger', {skip}, async () => {
  await recharge(D, 'order_dstress', 'STARTER');
  assert.equal(await bal(D), '99/11');
  const tries = await Promise.all([access(D, M2, true), access(D, M2, true), access(D, AF, true, 'afcat'), access(D, AF, true, 'afcat')]);
  // D is already grandfathered on AFCAT (previous test), so only M2 is actually bought, once.
  assert.deepEqual(tries.slice().sort(), ['owned', 'owned', 'owned', 'purchased']);
  assert.equal(await bal(D), '70/0', '110 coins - 40: 11 promotional + 29 purchased spent');
  const results = await Promise.all(Array.from({length: 16}, (_, i) =>
    i % 4 === 0 ? recharge(D, 'order_d' + i, 'STARTER') : access(D, M1, true)));
  assert.equal(results.filter((r) => r === 'credited').length, 4);
  assert.equal(await bal(D), '466/44', 'four more recharges; D already owns M1 and AFCAT so no further spend');
  assert.match(await q(`select min(purchased)||'/'||min(promotional) from dp_wallet.wallets`, null), /^\d+\/\d+$/);
  const drift = await q(`select count(*) from dp_wallet.wallets w where
    w.purchased <> coalesce((select sum(purchased) from dp_wallet.ledger l where l.user_id = w.user_id),0)
    or w.promotional <> coalesce((select sum(promotional) from dp_wallet.ledger l where l.user_id = w.user_id),0)`, null);
  assert.equal(drift, '0', 'every wallet equals the sum of its ledger');
});

test('admin operations: role-checked, audited, idempotent; ledger is append-only', {skip}, async () => {
  const adj = (actor, u, p, pr, ref) => q(`select public.dp_wallet_admin_adjust('${actor}','${u}',${p},${pr},'support goodwill','${ref}')`);
  assert.equal(await adj(A, A, 100, 0, 'a1'), 'forbidden');
  assert.equal(await adj(ADMIN, A, 0, 0, 'a2'), 'invalid');
  assert.equal(await adj(ADMIN, A, -1, 0, 'a3'), 'insufficient', 'cannot push a balance negative');
  assert.equal(await adj(ADMIN, A, 5, 5, 'a4'), 'adjusted');
  assert.equal(await adj(ADMIN, A, 5, 5, 'a4'), 'duplicate');
  assert.equal(await bal(A), '5/55');
  assert.equal(await q(`select count(*) from dp_wallet.admin_audit where action='adjust'`, null), '1');
  assert.match(await fails(`update dp_wallet.ledger set purchased = purchased + 1`, null), /append-only/);
  assert.match(await fails(`delete from dp_wallet.ledger`, null), /append-only/);
  assert.match(await fails(`truncate dp_wallet.ledger`, null), /append-only/);
  assert.match(await fails(`delete from dp_wallet.admin_audit`, null), /append-only/);
  assert.match(await fails(`update dp_wallet.wallets set purchased = -1 where user_id='${A}'`, null), /check constraint/);

  // Refund a purchase: coins return to the buckets they came from, entitlement is withdrawn, once only.
  assert.equal(await q(`select public.dp_wallet_admin_refund_purchase('${A}','${C}','mock','${M1}','nope')`), 'forbidden');
  assert.equal(await q(`select public.dp_wallet_admin_refund_purchase('${ADMIN}','${C}','mock','${M1}','content defect')`), 'refunded');
  assert.equal(await bal(C), '40/40', 'the M1 purchase was 40 promotional coins; they come back as promotional');
  assert.equal(await access(C, M1), 'locked');
  assert.equal(await q(`select public.dp_wallet_admin_refund_purchase('${ADMIN}','${C}','mock','${M1}','again')`), 'nothing_to_refund');
  assert.equal(await access(C, M1, true), 'purchased', 'can buy again after a refund');

  // Reverse a recharge: only while the credited coins are all still there.
  assert.equal(await q(`select public.dp_wallet_admin_reverse_recharge('${ADMIN}','order_one','chargeback')`), 'coins_already_spent');
  assert.equal(await q(`select public.dp_wallet_admin_reverse_recharge('${ADMIN}','order_missing','x')`), 'not_credited');
});

test('summary: admins excluded, promotional never counted as revenue', {skip}, async () => {
  assert.equal(await q(`select public.dp_wallet_admin_summary('${C}') is null`), 't');
  await recharge(ADMIN, 'order_adminpay', 'POPULAR', 29900);
  const s = JSON.parse(await q(`select public.dp_wallet_admin_summary('${ADMIN}')`));
  assert.equal(s.enabled, true);
  const real = Number(await q(`select coalesce(sum(amount_paise),0) from dp_wallet.payment_orders
    where credited_at is not null and user_id <> '${ADMIN}'`, null));
  assert.equal(s.recharge.gross_paise, real);
  assert.ok(s.recharge.gross_paise > 0);
  assert.equal(s.coins.signup_issued, 100);
  assert.ok(s.products.every((p) => typeof p.purchases === 'number'));
  const adminOnly = await q(`select count(*) from dp_wallet.entitlements where user_id = '${ADMIN}'`, null);
  assert.equal(adminOnly, '0');
});

test('snapshot shows the learner their own balance, plans and per-product access', {skip}, async () => {
  const s = JSON.parse(await q(`select public.dp_wallet_snapshot('${C}')`));
  assert.equal(s.plans.length, 3);
  assert.equal(s.signup_claimed, true);
  const m1 = s.products.find((p) => p.test_id === M1);
  assert.equal(m1.access, 'owned');
  assert.equal(m1.coin_price, 40);
  assert.ok(s.ledger.length >= 3);
  assert.equal(JSON.parse(await q(`select public.dp_wallet_snapshot('${U(99)}')`)).balance.purchased, 0);
});

test('catalogue prices follow the wallet flag, engine, active status and paid cutoff', {skip}, async () => {
  const prices = async (engine) => JSON.parse(await q(`select coalesce(json_agg(p order by test_id), '[]') from public.dp_wallet_mock_prices('${engine}') p`));
  assert.match(await fails("select * from public.dp_wallet_mock_prices('mock')", 'anon'), /permission denied/);
  await q(`update dp_wallet.products set paid_from=now() + interval '1 day' where test_id='${M2}'`, null);
  assert.deepEqual(await prices('mock'), [{ test_id: M1, coin_price: 40 }]);
  assert.deepEqual(await prices('afcat'), [{ test_id: AF, coin_price: 40 }]);
  await q(`update dp_wallet.products set active=false where test_id='${M1}'`, null);
  assert.deepEqual(await prices('mock'), []);
  await q('update dp_wallet.settings set enabled=false', null);
  try { assert.deepEqual(await prices('afcat'), []); }
  finally { await q('update dp_wallet.settings set enabled=true', null); }
});

test('manual recovery records exactly one audit with the credit and never audits a callback credit', {skip}, async () => {
  const reconcile = (actor, orderId, paymentId, amount = 9900, reason = '  checkout interrupted  ', role) =>
    q(`select public.dp_wallet_admin_reconcile('${actor}','${orderId}','${paymentId}',${amount},'INR','${reason}')`, role);
  assert.equal(await order(F, 'order_recover'), 't');
  assert.match(await fails(`select public.dp_wallet_admin_reconcile('${ADMIN}','order_recover','pay_recover',9900,'INR','why')`, 'authenticated'), /permission denied/);
  assert.equal(await reconcile(A, 'order_recover', 'pay_recover'), 'forbidden');
  assert.equal(await reconcile(ADMIN, 'order_recover', 'pay_recover', 9900, 'x'), 'invalid');
  assert.equal(await reconcile(ADMIN, 'order_recover', 'pay_recover', 1), 'mismatch');
  const results = await Promise.all(Array.from({ length: 4 }, () => reconcile(ADMIN, 'order_recover', 'pay_recover')));
  assert.deepEqual(results.sort(), ['already_credited', 'already_credited', 'already_credited', 'credited']);
  assert.equal(await bal(F), '99/11');
  const audit = JSON.parse(await q("select coalesce(json_agg(a), '[]') from dp_wallet.admin_audit a where action='reconcile'", null));
  assert.equal(audit.length, 1);
  const { actor, target_user, reference, reason, details } = audit[0];
  assert.deepEqual({ actor, target_user, reference, reason, details }, {
    actor: ADMIN, target_user: F, reference: 'order_recover', reason: 'checkout interrupted',
    details: { payment_id: 'pay_recover', amount_paise: 9900, purchased: 99, promotional: 11 },
  });
  assert.equal(await reconcile(ADMIN, 'order_one', 'pay_one'), 'already_credited');
  assert.equal(await q("select count(*) from dp_wallet.admin_audit where action='reconcile'", null), '1');
});
