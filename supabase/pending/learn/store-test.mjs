import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const db = new PGlite();
const u = "11111111-1111-4111-8111-111111111111",
  v = "22222222-2222-4222-8222-222222222222";
const sql = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
await db.exec(
  "create schema auth;create table auth.users(id uuid primary key);create table public.profiles(id uuid primary key,role text);create role anon;create role authenticated;create role service_role;",
);
await db.exec(sql("pilot.sql"));
await db.exec(`insert into auth.users values('${u}'),('${v}');insert into profiles values('${v}','admin');
insert into dp_learn.course values('physics-review-common','Common'),('physics-review-nda','NDA'),('biology-review','Biology');
insert into dp_learn.module values('m','module');
insert into dp_learn.curriculum select id,'m',1 from dp_learn.course;
insert into dp_learn.activity values('a','m',1,'Lesson','video',60,'{lesson.mp4}');`);
await db.exec(sql("store.sql"));
const one = async (q, args) => (await db.query(q, args)).rows[0].v;
const list = (user) => one("select public.dp_pilot($1,'list') v", [user]);
const call = (
  action,
  user = u,
  sku = "physics",
  order = "order_Test",
  pay = "pay_Test",
  amount = 29900,
) =>
  one("select public.dp_learn_store($1,$2,$3,$4,$5,$6) v", [
    action,
    user,
    sku,
    order,
    pay,
    amount,
  ]);
await db.exec("set role anon");
await assert.rejects(call("order"));
await db.exec("set role service_role");
assert.equal((await list(u)).length, 0);
assert.equal((await list(v)).length, 3);
assert.equal((await call("sample", null)).lesson, "lesson.mp4");
await assert.rejects(call("order", v));
assert.equal((await call("order")).amount, 29900);
await call("register");
assert.equal(
  (await call("register", u, "physics", "order_Other")).order,
  "order_Test",
);
assert.equal(await call("owns_order", v), false);
await assert.rejects(call("capture", v));
await assert.rejects(
  call("capture", u, "physics", "order_Test", "pay_Test", 100),
);
await call("capture");
const before = await call("history");
await call("capture", null);
assert.deepEqual(await call("history"), before);
assert.equal(
  Date.parse(before[0].expires) - Date.parse(before[0].paid),
  180 * 86400000,
);
assert.equal((await list(u)).length, 2);
await assert.rejects(call("order"));
await assert.rejects(call("capture", u, "physics", "order_Test", "pay_Bad"));
await call("register", u, "biology", "order_Bio");
await assert.rejects(call("capture", u, "biology", "order_Bio"));
await call("capture", null, "biology", "order_Bio", "pay_Bio");
assert.equal((await list(u)).length, 3);
await db.exec(
  "reset role; update dp_learn.purchase set paid_at=now()-interval '181 days';update profiles set role='student';set role service_role",
);
assert.equal((await list(u)).length, 0);
assert.equal((await list(v)).length, 0);
await assert.rejects(
  one("select public.dp_pilot($1,'open','biology-review','a') v", [u]),
);
await db.close();
console.log("Store tests passed");
