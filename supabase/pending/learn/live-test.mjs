// Offline check of live.sql on top of the other Learn SQL files (PGlite, synthetic data only).
import { createRequire } from "node:module";
const { PGlite } = createRequire(new URL("../../../frontend/package.json", import.meta.url))("@electric-sql/pglite");
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const db = new PGlite();
const sql = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const u = "11111111-1111-4111-8111-111111111111";
await db.exec("create schema auth;create table auth.users(id uuid primary key);create table public.profiles(id uuid primary key,role text);create role anon;create role authenticated;create role service_role;");
await db.exec(sql("pilot.sql"));
await db.exec(`insert into auth.users values('${u}');insert into dp_learn.course values('physics-review-common','C'),('physics-review-nda','N'),('biology-review','B'),('chemistry-review','H');insert into dp_learn.module values('m','m');insert into dp_learn.curriculum select id,'m',1 from dp_learn.course;insert into dp_learn.activity values('a','m',1,'L','video',60,'{v.mp4}');`);
await db.exec(sql("store.sql"));
await db.exec(sql("price-199.sql"));
await db.exec(sql("chemistry.sql"));
await db.exec(sql("live.sql"));
await db.exec(sql("live.sql")); // applying twice is harmless
const store = (a, order = "order_A", pay = "pay_A", user = u, sku = "physics") =>
  db.query("select public.dp_learn_store($1,$2,$5,$3,$4,19900) v", [a, user, order, pay, sku]).then((r) => r.rows[0].v);
const ops = (a, pay = null, receipt = null, amount = null) => db.query("select public.dp_learn_ops($1,$2,$3,$4) v", [a, pay, receipt, amount]).then((r) => r.rows[0].v);
const list = () => db.query("select public.dp_pilot($1,'list') v", [u]).then((r) => r.rows[0].v);

await db.exec("set role anon");
await assert.rejects(ops("pending"), "anon cannot call dp_learn_ops");
await assert.rejects(db.query("select * from dp_learn.refund_receipt"), "anon cannot read the ledger");
await db.exec("set role service_role");

await store("register");
assert.deepEqual(await ops("pending"), [], "a fresh order is not reconciled yet");
await db.exec("reset role; update dp_learn.purchase set created_at=now()-interval '1 hour'; set role service_role");
assert.deepEqual(await ops("pending"), ["order_A"]);

await store("capture", "order_A", "pay_A", null); // the reconciliation path captures without a user
assert.deepEqual(await ops("pending"), []);
assert.equal((await list()).length, 2, "paid: both physics tracks open");
assert.equal((await store("history")).length, 1);

assert.deepEqual(await ops("refund", "pay_A", "rfnd_A", 6000), { recorded: true });
assert.deepEqual(await ops("refund", "pay_A", "rfnd_A", 6000), { recorded: true });
assert.equal((await list()).length, 2, "partial and repeated receipt preserve access");
assert.equal((await store("history")).length, 1);
assert.deepEqual(await ops("refund", "pay_A", "rfnd_B", 13900), { recorded: true });
assert.equal((await list()).length, 0, "refunded: access removed");
assert.deepEqual(await store("history"), []);
await store("register", "order_Early");
assert.deepEqual(await ops("refund", "pay_Early", "full", 19900), { recorded: true });
await store("capture", "order_Early", "pay_Early", null);
assert.equal((await list()).length, 0, "refund before capture cannot grant access");
assert.deepEqual(await store("history"), []);
await store("capture", "order_Early", "pay_Early", null);
assert.equal((await list()).length, 0, "duplicate capture cannot restore access");
await assert.rejects(ops("refund", "not-a-payment"));
await assert.rejects(ops("other"));

// After a refund the learner can buy again.
await store("register", "order_B");
await store("capture", "order_B", "pay_B");
assert.equal((await list()).length, 2);

// Stale unpaid orders drop out of reconciliation after three days.
await assert.rejects(store("register", "order_C", "pay_C"), "blocked: already has access");
await db.exec("reset role; insert into dp_learn.purchase(order_id,sku,learner,created_at) values('order_Old','biology','" + u + "',now()-interval '4 days'); set role service_role");
assert.ok(!(await ops("pending")).includes("order_Old"));
for (const [sku, course] of [["biology","biology-review"],["chemistry","chemistry-review"]]) {
  const order = "order_" + sku, payment = "pay_" + sku;
  assert.equal((await store("register", order, payment, u, sku)).amount, 19900);
  await store("capture", order, payment, u, sku);
  assert.ok((await list()).some((row) => row.id === course), sku + " paid access");
  await ops("refund", payment, "full", 19900);
  assert.ok(!(await list()).some((row) => row.id === course), sku + " refunded");
}
await db.close();
console.log("live ok");
