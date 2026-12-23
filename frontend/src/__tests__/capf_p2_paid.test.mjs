// Real PostgreSQL engine (PGlite); no production database or provider requests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
const sql=(p)=>readFileSync(new URL('../../../supabase/pending/'+p,import.meta.url),'utf8');
test('10-coin CAPF charge is atomic, idempotent, admin-free and isolated from other wallet activity',async()=>{
 const db=new PGlite();
 const a='11111111-1111-4111-8111-111111111111',admin='22222222-2222-4222-8222-222222222222',other='33333333-3333-4333-8333-333333333333';
 try{
  await db.exec(`
   create role anon; create role authenticated; create role service_role;
   create schema auth;
   create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
   create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
   create table public.profiles(id uuid primary key references auth.users,onboarding_completed boolean,role text not null);
   create table public.mock_tests(id uuid primary key,status text not null);
   create table public.mock_sessions(user_id uuid,test_id uuid,started_at timestamptz);
   create table public.afcat_tests(id uuid primary key,status text not null,kind text not null);
   create table public.afcat_sessions(user_id uuid,test_id uuid,started_at timestamptz);
   insert into auth.users values ('${a}','testa@example.invalid',now()),('${admin}','admin@example.invalid',now()),('${other}','other@example.invalid',now());
   insert into profiles values ('${a}',true,'student'),('${admin}',true,'admin'),('${other}',true,'student');
  `);
  await db.exec(sql('monetisation/wallet.sql'));
  await db.exec(sql('20261127083000_capf_p2_answer_evaluations.sql'));
  await db.exec(sql('monetisation/capf-paper2-price.sql'));
  const q=async(stmt,args=[]) => (await db.query(stmt,args)).rows[0]?.v;
  const quote=(user)=>q('select public.capf_p2_price_quote($1) v',[user]);
  const reserve=(user,req=crypto.randomUUID())=>q("select public.capf_p2_reserve_paid_evaluation($1,$2,2026,1::smallint,'z','typed','test',5,now()-interval '1 day') v",[user,req]);
  const finish=(user,id,score=10)=>q("select public.capf_p2_complete_paid_evaluation($1,$2,'synthetic text',25,'{\"total\":10}'::jsonb,$3,'fixture',1,2) v",[user,id,score]);
  assert.equal((await quote(a)).available,false);
  await db.exec(`update dp_wallet.settings set enabled=true;insert into dp_wallet.wallets values ('${a}',7,15),('${other}',1,0);`);
  assert.deepEqual(await quote(a),{cost:10,balance:22,available:true});
  const req=crypto.randomUUID(),one=await reserve(a,req);
  assert.equal(one.status,'reserved');assert.equal((await quote(a)).balance,22);
  assert.equal((await reserve(a,req)).status,'pending');
  assert.equal((await finish(other,one.id)).status,'missing');
  assert.equal((await finish(a,one.id)).status,'completed');
  assert.equal((await quote(a)).balance,12);
  assert.equal((await finish(a,one.id)).status,'completed');assert.equal((await reserve(a,req)).status,'completed');
  assert.equal((await quote(a)).balance,12);
  assert.equal(await q("select count(*)::int v from dp_wallet.ledger where user_id=$1 and reference like 'capf-p2:%'",[a]),1);
  assert.equal(await q('select promotional v from dp_wallet.wallets where user_id=$1',[a]),5);
  assert.equal(await q('select purchased v from dp_wallet.wallets where user_id=$1',[a]),7);
  const two=await reserve(a);
  // Provider failure means no completion RPC; no debit.
  await db.exec(`update public.capf_p2_evaluations set status='FAILED' where id='${two.id}'`);
  assert.equal((await finish(a,two.id)).status,'failed');assert.equal((await quote(a)).balance,12);
  const three=await reserve(a);
  await assert.rejects(()=>finish(a,three.id,99)); // score constraint rolls back both ledger and balance.
  assert.equal((await quote(a)).balance,12);
  assert.equal((await finish(a,three.id)).status,'completed');
  assert.equal((await quote(a)).balance,2);
  assert.equal((await reserve(a)).status,'insufficient');
  assert.equal((await reserve(other)).status,'insufficient');
  assert.equal((await quote(other)).balance,1);
  // A concurrent wallet purchase after reservation may exhaust the balance.
  // Completion must not deliver a result or debit below zero.
  await db.exec(`update dp_wallet.wallets set purchased=10 where user_id='${other}'`);
  const race=await reserve(other);assert.equal(race.status,'reserved');
  await db.exec(`update dp_wallet.wallets set purchased=0 where user_id='${other}'`);
  assert.equal((await finish(other,race.id)).status,'insufficient');
  assert.equal((await quote(other)).balance,0);
  assert.equal(await q("select count(*)::int v from dp_wallet.ledger where user_id=$1",[other]),0);
  const free=await reserve(admin);assert.equal(free.status,'reserved');assert.equal((await finish(admin,free.id)).status,'completed');
  assert.equal((await quote(admin)).cost,0);
  assert.equal(await q("select count(*)::int v from dp_wallet.ledger where user_id=$1",[admin]),0);
  await db.exec('set role authenticated');
  await assert.rejects(()=>quote(a),/permission denied/);
  await db.exec('reset role');
  await db.exec('set role anon');
  await assert.rejects(()=>reserve(a),/permission denied/);
  await db.exec('reset role');
 }finally{await db.close();}
});
