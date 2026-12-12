import test from "node:test";
import assert from "node:assert/strict";
import { dashboardMockContext, dashboardMockHref, dashboardSectionalFocus } from "../lib/mock/dashboard-practice.ts";

test("shared GS dashboard stays neutral for several target exams", () => {
  const context = dashboardMockContext(null, ["CDS", "CAPF-AC"]);
  assert.equal(dashboardMockHref(context, "full"), "/mock-tests#available-mocks");
  assert.equal(dashboardMockHref(context, "sectional"), "/mock-tests?mode=sectional#sectional-select-title");
  assert.equal(dashboardMockHref(dashboardMockContext(null, ["CAPF-AC"]), "full"), "/mock-tests?exam=CAPF#available-mocks");
});
test("NDA and AFCAT shortcuts preserve the valid exam and paper selection", () => {
  assert.equal(dashboardMockHref(dashboardMockContext("nda-gat", []), "sectional"), "/mock-tests?mode=sectional&exam=NDA&paper=nda-gat#sectional-select-title");
  assert.deepEqual(dashboardSectionalFocus("NDA", "nda-gat"), { exam: "NDA", paperIndex: 1 });
  assert.equal(dashboardMockHref(dashboardMockContext(null, [], true), "full"), "/mock-tests?exam=AFCAT#available-mocks");
  assert.deepEqual(dashboardSectionalFocus("AFCAT", "nda-gat"), { exam: "AFCAT", paperIndex: 0 });
});
test("unavailable paper choices and malformed query values never create an invalid initial selection", () => {
  assert.equal(dashboardMockHref(dashboardMockContext("maths", ["CDS"]), "full"), "/mock-tests?exam=CDS#available-mocks");
  assert.equal(dashboardMockHref(dashboardMockContext("english", ["CDS"]), "sectional"), "/mock-tests?mode=sectional&exam=CDS#sectional-select-title");
  assert.deepEqual(dashboardSectionalFocus(["CAPF", "NDA"], "nda-gat"), { exam: "NDA", paperIndex: 0 });
});
