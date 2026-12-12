import assert from "node:assert/strict";
import test from "node:test";
import { isMockPaperId, mockCatalogueHref, mockSessionHref, MOCK_PRACTICE_PAPER } from "../lib/mock/papers.ts";
import { mockPaperAvailable, MOCK_STAGING_PROJECT, MOCK_PRODUCTION_PROJECT } from "../lib/mock/project-guard.ts";
import { localizeMockQuestion, sanitizeMockQuestion } from "../lib/mock/serialize.ts";
import { scoreStory, subjectLedger } from "../lib/mock/debrief.ts";
import { getScoringRules } from "../lib/examScoring.ts";

test("NDA GAT is a distinct paper and fails closed unless intentionally enabled on the matching project and environment", () => {
  const staging = { VERCEL_ENV: "preview", NEXT_PUBLIC_SUPABASE_URL: `https://${MOCK_STAGING_PROJECT}.supabase.co` };
  const prod = { VERCEL_ENV: "production", NEXT_PUBLIC_SUPABASE_URL: `https://${MOCK_PRODUCTION_PROJECT}.supabase.co`, MOCK_PRODUCTION_ENABLED: "true", DP_WALLET_ENABLED: "true", DP_WALLET_PRODUCTION_ENABLED: "true" };
  assert.ok(isMockPaperId("nda-gat"));
  assert.equal(mockCatalogueHref("nda-gat", "test"), "/mock/nda-gat?testId=test");
  assert.equal(mockSessionHref("nda-gat", "session"), "/mock/nda-gat/session");
  assert.equal(mockPaperAvailable("nda-gat", {}), false);
  assert.equal(mockPaperAvailable("nda-gat", staging), false);
  assert.equal(mockPaperAvailable("nda-gat", { ...staging, DP_NDA_GAT_PREVIEW: "1" }), true);
  assert.equal(mockPaperAvailable("nda-gat", { ...staging, DP_NDA_GAT_PRODUCTION: "1" }), false);
  assert.equal(mockPaperAvailable("nda-gat", prod), false);
  assert.equal(mockPaperAvailable("nda-gat", { ...prod, DP_NDA_GAT_PREVIEW: "1" }), false);
  assert.equal(mockPaperAvailable("nda-gat", { ...prod, DP_NDA_GAT_PRODUCTION: "1" }), true);
  assert.equal(mockPaperAvailable("nda-gat", { ...prod, VERCEL_ENV: "preview", DP_NDA_GAT_PRODUCTION: "1", DP_NDA_GAT_PREVIEW: "1" }), false);
  assert.equal(mockPaperAvailable("nda-gat", { ...prod, DP_NDA_GAT_PRODUCTION: "1", DP_WALLET_PRODUCTION_ENABLED: "false" }), false);
  assert.equal(mockPaperAvailable("nda-maths", { ...staging, DP_NDA_GAT_PREVIEW: "1" }), false);
  assert.equal(mockPaperAvailable("cds-english", {}), true);
});

const stem = { text: "Which colour?", bilingual: { en: "Which colour?", hi: "कौन-सा रंग?" }, correct_option: "B" };
const options = [["Red","लाल"], ["Blue","नीला"], ["Green","हरा"], ["White","सफेद"]].map(([en,hi])=>({ text:en, bilingual:{ en, hi, explanation:"private" } }));
test("GK switches complete stems and four options by key without exposing saved answers or explanations", () => {
  const q=sanitizeMockQuestion("gk", 51, "Science", stem, options);
  assert.deepEqual(q.options.map(o=>[o.key,o.text]), [["A","Red"],["B","Blue"],["C","Green"],["D","White"]]);
  const hi=localizeMockQuestion(q,"hi");
  assert.equal(hi.stem.text,"कौन-सा रंग?");
  assert.deepEqual(hi.options.map(o=>[o.key,o.text]), [["A","लाल"],["B","नीला"],["C","हरा"],["D","सफेद"]]);
  assert.doesNotMatch(JSON.stringify(q),/correct_option|explanation|private/);
  assert.throws(()=>sanitizeMockQuestion("gk",51,"Science",stem,[...options.slice(0,3),{ text:"White" }]),/Invalid option translation/);
  assert.throws(()=>sanitizeMockQuestion("gk",51,"Science",stem,[...options.slice(0,3),{ text:"White", bilingual:{en:"Wrong English",hi:"सफेद"} }]),/Invalid option translation/);
  assert.throws(()=>sanitizeMockQuestion("gk",51,"Science",{text:"Which colour?"},options),/require a translated stem/);
});
test("English remains English including passages; NDA Maths keeps its existing Hindi fallback", () => {
  const english=sanitizeMockQuestion("eng",1,"English",{text:"Main idea?",passage:{id:"rc",text:"English passage."}},["A","B","C","D"]);
  assert.equal(localizeMockQuestion(english,"hi"),english);
  const maths=sanitizeMockQuestion("maths",1,"Mathematics",stem,["1 only","2 only","Both 1 and 2","Neither 1 nor 2"]);
  assert.equal(localizeMockQuestion(maths,"hi").options[0].text,"केवल 1");
});
test("NDA GAT debrief and shared scoring use 600 marks and aggregate the exact one-third penalty", () => {
  const marking={correctPoints:12,wrongPoints:4,pointsDivisor:3};
  const rows=Array.from({length:150},(_,i)=>({position:i+1,subject:i<50?"English":"Science",outcome:"INCORRECT",marks:-1.33}));
  assert.equal(scoreStory(rows,marking).max,600);
  assert.equal(scoreStory(rows,marking).net,-200);
  assert.deepEqual(subjectLedger(rows,marking).map(s=>[s.subject,s.max,s.net]),[["English",200,-66.67],["Science",400,-133.33]]);
  const official = getScoringRules("NDA",MOCK_PRACTICE_PAPER["nda-gat"]);
  assert.equal(official.totalMarks,600);
  assert.equal(official.correctMarks,4);
  assert.equal(official.penaltyMarks,4/3);
});
