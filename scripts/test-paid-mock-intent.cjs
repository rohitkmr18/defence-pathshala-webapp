const { test } = require("node:test");
const assert = require("node:assert/strict");
const createLoader = require("./test-support/load-ts.cjs");
const load = createLoader();
const { encodePaidMockIntent, parsePaidMockIntent, mockIntentHref, walletIntentHref, sectionalIntentPool, sectionalCoinCost } = load("frontend/src/lib/mock/paid-mock-intent.ts");
const { authEntryDestination, resolveAuthDestination, welcomeCoinsWalletHref } = load("frontend/src/lib/auth-redirect.ts");
const sectional = {kind:"sectional",exam:"NDA",paper:1,subject:"Science & Technology",topic:"Biology",count:50};
const full = {kind:"full",paper:"cds-english",testId:"55111111-1111-4111-a111-111111111111"};
const internal = (href) => new URL(href, "https://audit.invalid");
const intentFrom = (href) => parsePaidMockIntent(internal(href).searchParams.get("intent"));

test("wallet and return href round-trip exact sectional and full mock selections", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(intentFrom(walletIntentHref(sectional,"recharge")))),sectional);
  assert.deepEqual(JSON.parse(JSON.stringify(intentFrom(mockIntentHref(sectional)))),sectional);
  assert.equal(mockIntentHref(full),"/mock/cds-english?testId="+full.testId);
  assert.equal(mockIntentHref({...full,paper:"afcat-full"}),"/afcat/lab?testId="+full.testId);
  assert.equal(sectionalIntentPool(sectional).topic,"Biology/Life Sciences");
  assert.equal(sectionalCoinCost(50),15);
});
test("invalid selectors, non-UUID products, extra data and external paths are rejected", () => {
  for (const x of [
    {...sectional,exam:"__proto__"},{...sectional,paper:4},{...sectional,subject:"Not a subject"},
    {...sectional,topic:"Unknown"}, {...sectional,count:100}, {...sectional,exam:"CDS",paper:1},
    {...sectional,next:"//steal.invalid"}, {...full,testId:"../../evil"}, {...full,paper:"https://steal.invalid"},
    { return:"https://steal.invalid" },
  ]) assert.equal(parsePaidMockIntent(JSON.stringify(x)),null);
  assert.equal(parsePaidMockIntent("{}"+" ".repeat(351)),null);
  assert.equal(parsePaidMockIntent("//steal.invalid"),null);
});
test("welcome sign-in and onboarding preserve a validated intent, ignore unsafe values", () => {
  const valid = encodePaidMockIntent(sectional);
  const target = welcomeCoinsWalletHref("sectional-mocks", valid);
  assert.deepEqual(JSON.parse(JSON.stringify(intentFrom(target))),sectional);
  const current = "/auth/welcome-coins?"+new URLSearchParams({from:"sectional-mocks",intent:valid});
  assert.equal(authEntryDestination("complete","/auth/welcome-coins",null,current),target);
  const next = internal(resolveAuthDestination("incomplete",target)).searchParams.get("next");
  assert.equal(next,target);
  assert.equal(welcomeCoinsWalletHref("evil", "https://evil.invalid"),"/dashboard/wallet#claim-welcome-coins");
});
