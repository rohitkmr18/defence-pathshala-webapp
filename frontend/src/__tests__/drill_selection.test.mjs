import test from "node:test";
import assert from "node:assert/strict";
import { DRILL_PAGE_SIZE, selectDrillBatch, normalizeDrillHistory, getGuestDrillSeenIds } from "../lib/drill-selection.ts";

const rows = count => Array.from({ length: count }, (_, i) => ({
  id: String(i + 1), question_id: `DP_${i + 1}`,
}));
const pick = async (pool, seen = [], size = 25, eligible = () => true, reads = []) => (
  await selectDrillBatch(async (offset, limit) => {
    reads.push(offset);
    return pool.slice(offset, offset + limit);
  }, new Set(seen.map(String)), size, eligible)
).map(row => Number(row.id));

test("35-question pool: next set gives 10 new then 15 originals", async () => {
  const pool = rows(35);
  const first = await pick(pool);
  assert.deepEqual(first, rows(25).map(row => Number(row.id)));
  assert.deepEqual(await pick(pool, first), [...rows(10).map(row => 25 + Number(row.id)), ...first.slice(0, 15)]);
});

test("50-question set includes all remaining eligible unique rows when pool is smaller", async () => {
  const pool = rows(35);
  const first = await pick(pool);
  assert.deepEqual(await pick(pool, first, 50), [...rows(10).map(row => 25 + Number(row.id)), ...first]);
});

test("scans subsequent pages before using repeats", async () => {
  const pool = rows(DRILL_PAGE_SIZE + 30);
  const reads = [];
  const firstPageIds = pool.slice(0, DRILL_PAGE_SIZE).map(row => row.id);
  const picked = await pick(pool, firstPageIds, 25, () => true, reads);
  assert.deepEqual(picked, rows(25).map(row => DRILL_PAGE_SIZE + Number(row.id)));
  assert.deepEqual(reads, [0, DRILL_PAGE_SIZE]);
});

test("preserves eligible canonical backfill when all questions were seen", async () => {
  const pool = rows(9);
  assert.deepEqual(await pick(pool, pool.map(row => row.id), 4, row => row.id !== "3"), [1, 2, 4, 5]);
});

test("excludes held questions and emits no duplicate row or canonical question", async () => {
  const pool = rows(6);
  pool.splice(1, 0, pool[0], { id: "20", question_id: pool[0].question_id });
  assert.deepEqual(await pick(pool, [], 25, row => row.id !== "4"), [1, 2, 3, 5, 6]);
});

test("history only accepts an array of canonical UUID-shaped keys", () => {
  const key = "c032bede-0aa5-457b-bce1-3f980dc4cb75";
  assert.deepEqual(normalizeDrillHistory([1, null, key, "DP_CDS_123"]), [key]);
  assert.deepEqual(normalizeDrillHistory(key), []);
});

function uuid(i) {
  return `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
}

test("guest history excludes cloud-owned and full-paper sessions", () => {
  const prefix = "practice:";
  const entries = [
    ["not-practice", JSON.stringify({ cloud_status: "local", question_ids: [uuid(1)] })],
    [prefix + "guest", JSON.stringify({ cloud_status: "local", mode: "attempt", question_ids: [uuid(2)] })],
    [prefix + "cloud", JSON.stringify({ cloud_status: "saved", server_id: uuid(3), question_ids: [uuid(3)] })],
    [prefix + "paper", JSON.stringify({ cloud_status: "local", mode: "full_paper", question_ids: [uuid(4)] })],
    [prefix + "corrupt", "{"],
  ];
  const storage = { length: entries.length, key: index => entries[index][0], getItem: key => new Map(entries).get(key) };
  assert.deepEqual(getGuestDrillSeenIds(() => storage, prefix), [uuid(2)]);
  assert.deepEqual(getGuestDrillSeenIds(() => { throw new Error("disabled"); }, prefix), []);
});

test("Drill route isolates saved learner history, preserves filters, and leaves GET resume alone", async () => {
  const ts = (await import("typescript")).default;
  const { readFileSync } = await import("node:fs");
  const filters = await import("../lib/question-filters.ts");
  const selection = await import("../lib/drill-selection.ts");
  const { isContentEligible } = await import("../lib/content-quality.ts");
  let signedIn = "learner-a";
  const trace = [];
  const pool = [...rows(35).map((x, i) => ({ ...x, id: uuid(i + 1), topic: "Probability" })), {
    id: uuid(36), question_id: "OTHER", topic: "Trigonometry",
  }].map((x, i) => ({ ...x, q_num: i + 1, exam: "NDA", paper: "Mathematics", content_eligible: true,
    question: "Sample question?", opt_a: "One", opt_b: "Two", opt_c: "Three", opt_d: "Four", final_opt: "A" }));
  const history = [
    { id: 1, user_id: "learner-a", mode: "instant", question_ids: pool.slice(0, 25).map(row => row.id) },
    { id: 2, user_id: "learner-a", mode: "full_paper", question_ids: pool.slice(25).map(row => row.id) },
    { id: 3, user_id: "learner-b", mode: "attempt", question_ids: pool.slice(25).map(row => row.id) },
  ];
  const api = { from(table) {
    let data = table === "practice_sessions" ? history : pool, low = 0, high = Infinity;
    trace.push(table);
    const q = {
      select: () => q,
      eq: (field, value) => { data = data.filter(item => item[field] === value); return q; },
      in: (field, values) => { data = data.filter(item => values.includes(item[field])); return q; },
      order: () => q,
      limit: n => { high = n; return q; },
      range: (start, end) => { low = start; high = end + 1; return q; },
      then: resolve => Promise.resolve({ data: data.slice(low, high), error: null }).then(resolve),
    };
    return q;
  } };
  const modules = {
    "next/server": { NextResponse: { json: (body, init) => Response.json(body, init) } },
    "@supabase/supabase-js": { createClient: () => api },
    "@/lib/supabase/server": { createClient: async () => ({ auth: { getUser: async () => signedIn
      ? { data: { user: { id: signedIn } }, error: null }
      : { data: { user: null }, error: { name: "AuthSessionMissingError" } } } }) },
    "@/lib/exact-pyq": { EXACT_PYQ_ID: /^DP_/, questionBeforeAttempt: x => x },
    "@/lib/drill-selection": selection,
    "@/lib/exams": { expandExamQuery: x => [x] },
    "@/lib/question-intelligence": { normalizeQuestion: x => x },
    "@/lib/question-filters": filters,
    "@/lib/content-quality": { isContentEligible },
    "@/lib/exam-registry": { liveDbPaperValues: () => ["Mathematics"], paperTabDbValues: () => ["Mathematics"] },
  };
  const compiled = ts.transpileModule(readFileSync(new URL("../app/api/practice/questions/route.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const handlers = {};
  new Function("require", "exports", "process", compiled)(key => {
    assert.ok(modules[key], `Unexpected route dependency: ${key}`);
    return modules[key];
  }, handlers, { env: { SUPABASE_SERVICE_ROLE_KEY: "synthetic" } });
  const req = (query, seenIds) => ({ nextUrl: new URL(`https://example.test/api/practice/questions?${query}`),
    json: async () => ({ seenIds }) });
  const query = "exam=NDA&topic=Probability&limit=25";
  // An authenticated request ignores a forged client history. Full-paper
  // exposure and another user's history must not remove the ten new rows.
  let res = await handlers.POST(req(query, pool.map(q => q.id)));
  assert.equal(res.status, 200);
  assert.match(res.headers.get("cache-control"), /no-store/);
  assert.deepEqual((await res.json()).questions.map(q => q.id), [...pool.slice(25, 35), ...pool.slice(0, 15)].map(q => q.id));
  signedIn = null;
  trace.length = 0;
  res = await handlers.POST(req(query, pool.slice(0, 25).map(q => q.id)));
  assert.deepEqual((await res.json()).questions.map(q => q.id), [...pool.slice(25, 35), ...pool.slice(0, 15)].map(q => q.id));
  assert.ok(!trace.includes("practice_sessions"));
  trace.length = 0;
  res = await handlers.GET(req("ids=" + [uuid(27), uuid(29)].join(",")));
  assert.deepEqual((await res.json()).questions.map(q => q.id), [uuid(27), uuid(29)]);
  assert.ok(!trace.includes("practice_sessions"));
  assert.equal((await handlers.POST(req("ids=" + uuid(5), []))).status, 400);
});
