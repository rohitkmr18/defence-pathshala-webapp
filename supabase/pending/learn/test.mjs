import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const u = "11111111-1111-4111-8111-111111111111",
  v = "22222222-2222-4222-8222-222222222222";
await db.exec(
  "create schema auth;create table auth.users(id uuid primary key);create role anon;create role authenticated;create role service_role;",
);
await db.exec(readFileSync(new URL("pilot.sql", import.meta.url), "utf8"));
await db.exec(`insert into auth.users values('${u}'),('${v}');
set search_path=dp_learn,public;
insert into course values('phy','Physics'),('bundle','Science');
insert into module values('m','Mechanics');
insert into curriculum values('phy','m',1),('bundle','m',1);
insert into activity values ('a','m',1,'Motion','video',10,'{a.mp4}'),('b','m',2,'Motion','reading',null,'{a.jpg}'),('c','m',3,'Test','assessment',null,'{}');
insert into question select 'c',i,'Q','{a,b,c,d}',0,'why' from generate_series(1,10)i;
insert into access values('${u}','phy',now()+interval '1 day'),('${u}','bundle',now()+interval '1 day'),('${v}','phy',now()-interval '1 day');
set role service_role`);
async function call(action, id, data = {}, user = u, course = "phy") {
  return (
    await db.query("select public.dp_pilot($1,$2,$3,$4,$5) result", [
      user,
      action,
      course,
      id,
      JSON.stringify(data),
    ])
  ).rows[0].result;
}
assert.deepEqual(await call("list", null, {}, v), []);
await assert.rejects(call("open", "a", {}, v), { code: "42501" });
await call("open", "a");
for (let i = 0; i < 2; i++)
  assert.equal(
    (
      await call("watch", "a", {
        position: 10,
        ticks: [0, 1, 2, 3, 4, 5, 6, 7],
      })
    ).complete,
    false,
  );
assert.equal(
  (await call("watch", "a", { position: 9, ticks: [8] })).complete,
  true,
);
assert.equal((await call("open", "a", {}, u, "bundle")).position, 9);
await call("open", "b");
await call("read", "b");
assert.equal((await call("list"))[0].done, 2);
assert.equal((await call("outline", null))[0].complete, true);
assert.deepEqual(Object.keys((await call("open", "c")).questions[0]).sort(), [
  "options",
  "stem",
]);
const submission = { request: u, answers: Array(10).fill(1) };
await assert.rejects(call("submit", "c", { request: v, answers: [] }));
assert.equal((await call("submit", "c", submission)).complete, false);
await call("submit", "c", submission);
submission.answers.fill(0, 0, 7);
await assert.rejects(call("submit", "c", submission));
const result = await call("submit", "c", { ...submission, request: v });
assert.equal(result.score, 7);
assert.equal((await call("open", "c")).previous.score, 7);
assert.equal((await call("open", "c")).previous.review[0].correct, 0);
await assert.rejects(call("open", "c", {}, v), { code: "42501" });
assert.equal(result.complete, true);
assert.equal((await call("list"))[0].done, 3);
await db.exec("reset role");
assert.equal(
  (await db.query("select count(*) n from dp_learn.attempt")).rows[0].n,
  2,
);
for (const role of ["anon", "authenticated"]) {
  await db.exec("set role " + role);
  await assert.rejects(call("list"), { code: "42501" });
  await assert.rejects(db.query("select * from dp_learn.question"), {
    code: "42501",
  });
  await db.exec("reset role");
}
console.log(
  "PASS: grants, expiry, shared progress, seeks, scoring, retries, answer isolation",
);
await db.close();
