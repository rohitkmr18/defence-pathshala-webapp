const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = (file) => fs.readFileSync("frontend/src/" + file, "utf8");

test("CDS diagnostic accepts only the named preset, not arbitrary paths or conflicting inputs", async () => {
  const { CDS_DIAGNOSTIC_HREF, CDS_DIAGNOSTIC_WALLET, CDS_DIAGNOSTIC_SUBJECT, isCdsDiagnosticPreset } =
    await import("../frontend/src/lib/mock/cds-diagnostic.ts");
  assert.equal(CDS_DIAGNOSTIC_HREF, "/mock-tests?mode=sectional&start=cds-gk-25");
  assert.equal(CDS_DIAGNOSTIC_WALLET, "/dashboard/wallet?from=cds-gk-25");
  assert.equal(CDS_DIAGNOSTIC_SUBJECT, "Geography");
  for (const bad of [undefined, "cds-gk-50", ["cds-gk-25"], "//evil.example", "CDS-GK-25"]) assert.equal(isCdsDiagnosticPreset(bad), false);
  assert.equal(isCdsDiagnosticPreset("cds-gk-25"), true);
});

test("diagnostic uses the qualified existing flow and keeps signed-in credit separate from starting", () => {
  for (const file of ["app/mock-tests/cds/page.tsx","app/pyqs/[exam]/page.tsx","app/exams/[exam]/page.tsx"]) {
    assert.match(source(file), /sectionalRuntime\(\)/);
    assert.match(source(file), /CDS_DIAGNOSTIC_HREF/);
  }
  const preview = source("components/mock/SectionalPreview.tsx");
  assert.match(preview, /authUrl\("\/auth\/login", CDS_DIAGNOSTIC_HREF\)/);
  assert.match(preview, /if \(!stock \|\| !confirmed \|\| requestInFlight.current\) return;/);
  assert.match(preview, /onClick=\{\(\)=>void start\(\)\}/);
  assert.match(preview, /confirmSpend:true/);
  assert.match(source("app/dashboard/wallet/wallet-client.tsx"), /href=\{CDS_DIAGNOSTIC_HREF\}/);
});

test("AFCAT, CDS PYQs and CDS sample acquisition copy do not say paid full mocks are free", () => {
  for (const file of ["app/afcat/page.tsx","app/pyqs/[exam]/page.tsx","app/exams/[exam]/page.tsx","app/mock-tests/cds/sample-questions/page.tsx"]) {
    assert.doesNotMatch(source(file), /free (?:full.length (?:CDS|AFCAT)|AFCAT mock|CDS GK mock|CDS GK or English mock)/i);
  }
});
