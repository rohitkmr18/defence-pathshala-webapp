// Exercise R1A's application authorization against rows captured through the
// real disposable PostgREST server. The Supabase Auth boundary is synthetic.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { test } = require("node:test");
const createLoader = require("./test-support/load-ts.cjs");

const evidencePath = process.env.R1A1_ROLE_EVIDENCE;
assert.ok(evidencePath, "Provide role rows from the disposable PostgREST acceptance");
const evidence = JSON.parse(fs.readFileSync(evidencePath, "utf8"));

async function checkRole(row) {
  const user = { id: row.id, role: "authenticated" };
  if (row.label === "user_metadata") user.user_metadata = { role: "admin" };
  if (row.label === "app_metadata") user.app_metadata = { role: "admin" };
  const query = {
    select(fields) { assert.equal(fields, "role"); return this; },
    eq(key, value) { assert.equal(key, "id"); assert.equal(value, row.id); return this; },
    maybeSingle() { return { data: row.profile, error: null }; },
  };
  const supabase = {
    auth: {
      getSession: () => ({ data: { session: { access_token: "synthetic-existing-session" } } }),
      getUser: (token) => {
        assert.equal(token, "synthetic-existing-session");
        return { data: { user }, error: null };
      },
    },
    from(table) { assert.equal(table, "profiles"); return query; },
  };
  const load = createLoader({ "@/lib/supabase/server": { createClient: async () => supabase } });
  return (await load("frontend/src/lib/admin.ts").checkIsAdmin()).isAdmin;
}

test("R1A trusts persisted roles returned by the real local PostgREST fixtures", async () => {
  assert.equal(evidence.length, 15);
  for (const row of evidence) {
    const expected = row.label === "after_service_admin" ||
      (row.fixture === "r1a1_production" && row.label === "admin");
    assert.equal(await checkRole(row), expected, `${row.fixture} ${row.label}`);
  }
});

test("an existing administrator session loses application access after removal", async () => {
  const before = evidence.find((row) => row.fixture === "r1a1_production" && row.label === "admin");
  const after = evidence.find((row) => row.fixture === before.fixture && row.label === "after_service_student");
  assert.equal(before.id, after.id);
  assert.equal(await checkRole(before), true);
  assert.equal(await checkRole(after), false);
});
