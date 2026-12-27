// Offline check of combo-499.sql on top of the other Learn SQL files (PGlite, synthetic data only).
import { createRequire } from "node:module";
const { PGlite } = createRequire(new URL("../../../frontend/package.json", import.meta.url))("@electric-sql/pglite");
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const db = new PGlite();
const sql = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const id = (n) => `${String(n).repeat(8)}-1111-4111-8111-111111111111`;
const [early, buyer, single, admin] = [1, 2, 3, 4].map(id);
await db.exec("create schema auth;create table auth.users(id uuid primary key);create table public.profiles(id uuid primary key,role text);create role anon;create role authenticated;create role service_role;");
await db.exec(sql("pilot.sql"));
await db.exec(`insert into auth.users values('${early}'),('${buyer}'),('${single}'),('${admin}');insert into public.profiles values('${admin}','admin');insert into dp_learn.course values('physics-review-common','C'),('physics-review-nda','N'),('biology-review','B'),('chemistry-review','H');insert into dp_learn.module values('m','m');insert into dp_learn.curriculum select id,'m',1 from dp_learn.course;insert into dp_learn.activity values('a','m',1,'L','video',60,'{v.mp4}');`);
for (const f of ["store.sql", "price-199.sql", "chemistry.sql", "live.sql"]) await db.exec(sql(f));

const store = (action, user, sku, { order = "order_A", pay = "pay_A", amount = 19900 } = {}) =>
  db.query("select public.dp_learn_store($1,$2,$3,$4,$5,$6) v", [action, user, sku, order, pay, amount]).then((r) => r.rows[0].v);
const refund = (pay, receipt, amount) => db.query("select public.dp_learn_ops('refund',$1,$2,$3) v", [pay, receipt, amount]).then((r) => r.rows[0].v);
const list = (user) => db.query("select public.dp_pilot($1,'list') v", [user]).then((r) => r.rows[0].v.map((c) => c.id).sort());
const ALL = ["biology-review", "chemistry-review", "physics-review-common", "physics-review-nda"];
const combo = "science-combo";

// A course bought, and one still at checkout, before the change.
await db.exec("set role service_role");
await store("register", early, "physics", { order: "order_Before" });
await store("capture", early, "physics", { order: "order_Before", pay: "pay_Before" });
await store("register", early, "biology", { order: "order_Open" });
await assert.rejects(store("order", buyer, combo), "no combo yet");
await db.exec("reset role");
await db.exec(sql("combo-499.sql"));
await db.exec(sql("combo-499.sql")); // applying twice is harmless

await db.exec("set role anon");
await assert.rejects(store("order", buyer, combo), "learners cannot call the store directly");
await db.exec("reset role; set role service_role");
assert.deepEqual(await list(early), ["physics-review-common", "physics-review-nda"], "earlier purchase kept");
await store("capture", early, "biology", { order: "order_Open", pay: "pay_Open" });
assert.equal((await list(early)).length, 3, "a checkout open during the change still completes");
await refund("pay_Before", "full", 19900);
assert.deepEqual(await list(early), ["biology-review"], "an earlier ₹199 purchase still refunds at ₹199");

// Buying the combo opens all three subjects for the combo price only.
assert.deepEqual(await store("order", buyer, combo), { order: null, amount: 49900 });
await assert.rejects(store("register", buyer, combo, { order: "order_Cheap" }), "₹199 cannot open a combo order");
assert.deepEqual(await store("register", buyer, combo, { order: "order_Combo", amount: 49900 }), { order: "order_Combo", amount: 49900 });
assert.deepEqual(await store("order", buyer, combo), { order: "order_Combo", amount: 49900 }, "a fresh checkout is reused");
assert.equal(await store("owns_order", buyer, combo, { order: "order_Combo" }), true);
await assert.rejects(store("capture", buyer, combo, { order: "order_Combo", pay: "pay_Combo" }), "₹199 cannot pay for the combo");
assert.deepEqual(await list(buyer), []);
assert.deepEqual(await store("capture", null, null, { order: "order_Combo", pay: "pay_Combo", amount: 49900 }), { sku: combo });
assert.deepEqual(await list(buyer), ALL);
const [bought] = await store("history", buyer);
assert.equal(bought.sku, combo);
assert.equal(Date.parse(bought.expires) - Date.parse(bought.paid), 180 * 86400000);
for (const sku of ["physics", "chemistry", "biology", combo]) await assert.rejects(store("order", buyer, sku), sku + " is already open");

// A ₹199 refund on a ₹499 combo is partial; the rest ends access.
await refund("pay_Combo", "rfnd_1", 19900);
assert.deepEqual(await list(buyer), ALL, "partial refund keeps access");
await refund("pay_Combo", "rfnd_2", 30000);
assert.deepEqual(await list(buyer), [], "refunded in full");
assert.deepEqual(await store("history", buyer), []);

// The refund notice can arrive before the payment notice.
await store("register", buyer, combo, { order: "order_Late", amount: 49900 });
await refund("pay_Late", "full", 49900);
await store("capture", null, null, { order: "order_Late", pay: "pay_Late", amount: 49900 });
assert.deepEqual(await list(buyer), [], "refund before capture cannot grant access");

// Singles stay at ₹199, and owning one blocks the combo.
await assert.rejects(store("register", single, "chemistry", { order: "order_Dear", amount: 49900 }));
await store("register", single, "chemistry", { order: "order_Single" });
await assert.rejects(store("capture", single, "chemistry", { order: "order_Single", pay: "pay_Single", amount: 49900 }));
await store("capture", single, "chemistry", { order: "order_Single", pay: "pay_Single" });
assert.deepEqual(await list(single), ["chemistry-review"]);
await assert.rejects(store("order", single, combo), "combo would sell Chemistry twice");
assert.equal((await store("order", single, "physics")).amount, 19900);
assert.deepEqual(await list(admin), ALL, "admin sees each course once");
await assert.rejects(store("order", single, "history"), "unknown product");
await assert.rejects(refund("pay_Single", "full", 0));
await db.close();
console.log("combo ok");
