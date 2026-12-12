const { test } = require("node:test");
const assert = require("node:assert/strict");
const load = require("./test-support/load-ts.cjs")();
const { availableSectional, fullPaperForSectional, sectionalCandidates } = load("frontend/src/lib/mock/contextual-practice.ts");
const { mockIntentHref, parsePaidMockIntent, sectionalIntentPool } = load("frontend/src/lib/mock/paid-mock-intent.ts");

test("CDS Geography CTA retains the original diagnostic and the validated structured selection", () => {
  const [option] = sectionalCandidates("CDS", "Geography", "Rivers");
  const state = { order: [sectionalIntentPool(option)] };
  assert.deepEqual(availableSectional([option], state, true), option);
  const params = new URL(mockIntentHref(option), "https://example.com").searchParams;
  assert.equal(params.get("start"), "cds-gk-25");
  assert.deepEqual({ ...parsePaidMockIntent(params.get("intent")) }, { ...option });
});

test("exact science topic beats a mixed pool, only when the learner has a fresh set", () => {
  const list = sectionalCandidates("CAPF-AC", "Biology", "Cell structure");
  const [exact, mixed] = list;
  const onlyMixed = { canStart: true, pools: [{ ...sectionalIntentPool(exact), available: 0 }, { ...sectionalIntentPool(mixed), available: 1 }] };
  assert.equal(exact.topic, "Biology");
  assert.equal(availableSectional(list, onlyMixed, false), mixed);
  onlyMixed.pools[0].available = 1;
  assert.equal(availableSectional(list, onlyMixed, false), exact);
  assert.equal(availableSectional(list, { ...onlyMixed, canStart: false }, false), null);
  assert.equal(availableSectional(list, { ...onlyMixed, layoutOnly: true }, false), null);
  assert.equal(availableSectional(list, { order: [{...sectionalIntentPool(exact), kind: "subject"}] }, true), null);
});

test("unsupported topics and papers do not send aspirants to unrelated tests", () => {
  assert.equal(sectionalCandidates("CDS", "English", "Reading").length, 0);
  assert.equal(sectionalCandidates("NDA", "Mathematics", "unsupported").length, 0);
  assert.deepEqual({ ...fullPaperForSectional("NDA", "Mathematics") }, { exam: "NDA", paper: "nda-maths", label: "NDA Mathematics full mock" });
  assert.equal(fullPaperForSectional("NDA", "Science & Technology").paper, "nda-gat");
  assert.equal(fullPaperForSectional("AFCAT", "Reasoning").paper, "afcat-full");
  assert.equal(fullPaperForSectional("CDS", "Mathematics"), null);
});
