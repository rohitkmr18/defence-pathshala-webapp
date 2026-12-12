// From the repository root (installs only into a disposable directory):
//   deps=$(mktemp -d)
//   npm --prefix "$deps" install --save-exact @electric-sql/pglite@0.3.14
//   DP_PGLITE_ENTRY="$deps/node_modules/@electric-sql/pglite/dist/index.js" node scripts/test-sectional-admin-sql.mjs
// This exercises a fresh, local WASM PostgreSQL instance without Supabase or network access.
import { pathToFileURL } from "node:url";
if (!process.env.DP_PGLITE_ENTRY) throw new Error("Set DP_PGLITE_ENTRY to the local PGlite module; see the file header.");
const { PGlite } = await import(pathToFileURL(process.env.DP_PGLITE_ENTRY).href);
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const db = new PGlite();
const source = readFileSync("supabase/pending/sectionals/admin-free-start.sql","utf8");
const admin = "10000000-0000-4000-a000-000000000001";
const empty = "10000000-0000-4000-a000-000000000002";
const learner = "10000000-0000-4000-a000-000000000003";
const request = n => "20000000-0000-4000-a000-"+String(n).padStart(12,"0");
const release = "dp-sec-prod-fixture";
const q = (sql, args) => db.query(sql,args).then(x=>x.rows);
await db.exec(`
create role service_role; create role anon; create role authenticated;
create schema auth;
create table auth.users (id uuid primary key);
create table public.profiles (id uuid primary key, role text);
create schema dp_wallet;
create table dp_wallet.wallets (user_id uuid primary key, purchased integer not null default 0, promotional integer not null default 0);
create table dp_wallet.sectional_prices(question_count integer primary key, coin_price integer not null);
create table dp_wallet.ledger(user_id uuid, kind text, reference text primary key, purchased integer, promotional integer);
create table dp_wallet.fixture_setting(enabled boolean);
create function dp_wallet.is_admin(p_user uuid) returns boolean
 language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.profiles p where p.id=p_user and p.role='admin')
 $$;
insert into dp_wallet.fixture_setting values (true);
create function dp_wallet.is_enabled() returns boolean language sql stable as $$select enabled from dp_wallet.fixture_setting$$;
insert into dp_wallet.sectional_prices values(25,10),(50,15);
insert into auth.users values('${admin}'),('${empty}'),('${learner}');
insert into public.profiles values('${admin}','admin'),('${empty}','learner'),('${learner}','learner');
insert into dp_wallet.wallets values ('${admin}',0,0),('${learner}',10,20);
`);
await db.exec(readFileSync("supabase/pending/sectionals/held-inventory.sql","utf8"));
await db.exec(readFileSync("supabase/pending/sectionals/paid-start.sql","utf8"));
await db.exec("alter table dp_sectional.seen_question add column display_position integer not null default 1");
await db.exec(`
insert into dp_sectional.release(release_id,source_lock_sha256,state)
 values ('${release}',repeat('a',64),'active'),('dp-sec-prod-held',repeat('b',64),'held');
insert into dp_sectional.fixed_set(release_id,set_id,subject,topic,kind,eligible_exams,slot,content_sha256)
 select '${release}','fixture-'||slot,'Geography','Geography','mixed',array['CDS'],slot,repeat('c',64)
 from generate_series(1,4) slot;
insert into dp_sectional.set_question(release_id,set_id,position,question_id,body)
 select '${release}','fixture-'||slot,pos,'fixture:'||slot||':'||pos,'{}'::jsonb
 from generate_series(1,4) slot cross join generate_series(1,25) pos;
`);
const start = async (user,n,count,price,rel=release) => {
 const placeholders = price === undefined ? "" : ", $9";
 const args = [user,request(n),rel,"CDS","Geography","Geography","mixed",count];
 if (price!==undefined) args.push(price);
 return (await q("select public.dp_sectional_start($1,$2,$3,$4,$5,$6,$7,$8"+placeholders+") as value",args))[0].value;
};
const stock = async user => (await q("select public.dp_sectional_availability($1,$2) as value",[user,release]))[0].value;
const num = async sql => Number((await q(sql))[0].n);
await db.exec(source);
assert.equal((await stock(admin)).adminFree,true);
assert.equal((await stock(empty)).adminFree,false);
assert.equal((await stock(learner)).balance,30);
assert.equal(await num(`select count(*) n from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace where ns.nspname='public' and p.proname in ('dp_sectional_start','dp_sectional_availability') and has_function_privilege('service_role',p.oid,'EXECUTE') and not has_function_privilege('anon',p.oid,'EXECUTE') and not has_function_privilege('authenticated',p.oid,'EXECUTE')`),3);
await db.exec("begin");
try {
 assert.deepEqual(await start(empty,1,25,0),{status:"price_changed",price:10});
 assert.deepEqual(await start(empty,1,25),{status:"insufficient",price:10});
 assert.equal((await start(admin,2,25,0,"dp-sec-prod-held")).status,"unavailable");
 const free = await start(admin,3,25,0);
 assert.equal(free.status,"started"); assert.equal(free.charged,0);
 assert.deepEqual(await start(admin,3,25,0),{status:"owned",attemptId:free.attemptId});
 assert.equal((await start(admin,3,50,0)).status,"request_mismatch");
 assert.equal((await start(admin,4,50)).charged,0,"legacy admin request is also free");
 assert.equal((await start(admin,5,50,0)).status,"exhausted","only one unused set remains");
 assert.equal((await start(admin,6,25,0)).charged,0);
 assert.equal((await start(admin,7,25,0)).status,"exhausted");
 assert.equal((await stock(admin)).balance,0);
 assert.equal(await num(`select count(*) n from dp_wallet.ledger where user_id='${admin}'`),0);
 assert.equal(await num(`select count(*) n from dp_sectional.seen_question where user_id='${admin}'`),100);
 assert.equal(await num(`select count(distinct display_position) n from dp_sectional.seen_question where attempt_id='${free.attemptId}'`),25);
 await q("update public.profiles set role='learner' where id=$1",[admin]);
 assert.equal((await start(admin,8,25,0)).status,"price_changed","stale free quote must not spend after role revocation");
 const paid25 = await start(learner,10,25);
 assert.equal(paid25.charged,10);
 assert.equal((await start(learner,10,25)).status,"owned");
 const paid50 = await start(learner,11,50);
 assert.equal(paid50.charged,15);
 assert.equal((await stock(learner)).balance,5);
 assert.equal(await num(`select count(*) n from dp_wallet.ledger where user_id='${learner}'`),2);
 assert.equal(await num(`select -sum(purchased+promotional) n from dp_wallet.ledger where user_id='${learner}'`),25);
} finally { await db.exec("rollback"); }
assert.equal(await num("select count(*) n from dp_sectional.owned_attempt"),0);
assert.equal(await num("select count(*) n from dp_wallet.ledger"),0);
assert.equal((await stock(learner)).balance,30);
console.log("PASS: local PostgreSQL migration, grants, zero-cost admin 25/50, legacy call, replay/mismatch, held/exhaustion, role downgrade, zero-balance learner, 10/15 learner charging, private shuffle and transactional rollback.");
await db.close();
