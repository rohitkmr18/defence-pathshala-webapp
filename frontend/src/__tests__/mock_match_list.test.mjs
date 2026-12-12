import assert from "node:assert/strict";
import test from "node:test";
import {parseMatchStem} from "../lib/mock/match-list.ts";

test("keeps the legacy semicolon lists, titles and internal semicolons", ()=>{
 const s="Pair the entries.\nList-I (Examples): A. Alpha; description; B. Beta\nList-II (Categories): 1. First; 2. Second";
 const result=parseMatchStem(s);
 assert.equal(result?.left.title,"List-I (Examples)");
 assert.deepEqual(result?.left.items,[{label:"A",text:"Alpha; description"},{label:"B",text:"Beta"}]);
 assert.equal(result?.right.title,"List-II (Categories)");
});
test("accepts space-separated English and Hindi headings and retains introduction and footer", ()=>{
 for(const [plain,one,two,footer] of [
   ["Match List I with List II.","List I","List II","Select the correct matching."],
   ["सूची I का सूची II से मिलान कीजिए।","सूची I","सूची II","सही मिलान चुनिए।"],
 ]){
  const result=parseMatchStem(`${plain}\n${one}: 1. First; 2. Second\n${two}: p. Alpha; q. Beta\n${footer}`);
  assert.equal(result?.intro,plain); assert.equal(result?.prompt,footer);
  assert.deepEqual(result?.left.items.map(x=>x.label),["1","2"]); assert.deepEqual(result?.right.items.map(x=>x.label),["p","q"]);
 }
});
test("accepts headings and item rows on distinct lines without dropping the prompt",()=>{
 const result=parseMatchStem("Match entries:\nList-I (Terms)\nA. Alpha\nB. Beta\nList-II\n1. First\n2. Second\nSelect the correct answer using the code given below:");
 assert.equal(result?.intro,"Match entries:"); assert.equal(result?.prompt,"Select the correct answer using the code given below:");
 assert.deepEqual(result?.right.items,[{label:"1",text:"First"},{label:"2",text:"Second"}]);
});
test("list pairs within a sentence retain cross-language parenthesized labels and prompts",()=>{
 for(const [prefix,one,two,mark,footer] of [
  ["Match List I with List II.","List I","List II",".","Select the correct matching."],
  ["सूची I का सूची II से मिलान कीजिए।","सूची I","सूची II","।","सही मिलान चुनिए।"],
 ]){
  const result=parseMatchStem(`${prefix} ${one}: (a) Alpha; (b) Beta${mark} ${two}: (1) First; (2) Second${mark} ${footer}`);
  assert.equal(result?.intro,prefix); assert.equal(result?.prompt,footer);
  assert.deepEqual(result?.left.items.map(x=>x.label),["a","b"]);
  assert.deepEqual(result?.right.items.map(x=>x.label),["1","2"]);
 }
});
test("unknown text and malformed labels fail closed; the original stem remains available for plain rendering",()=>{
 for(const s of [
  "Pair the entries.\nList I: 1. First; 3. Third\nList II: A. Alpha; B. Beta",
  "Pair the entries.\nList I\nA. Alpha\nUnexpected text cannot be dropped.\nB. Beta\nList II\n1. First\n2. Second",
  "Pair the entries.\nList I: 1. First; 2. Second\nList II: A. Alpha; B. Beta\nAn arbitrary trailing line is kept by the plain fallback.",
  "Pair the entries.\nList I: 1. First; 2. Second\nList I: A. Alpha; B. Beta",
 ]) assert.equal(parseMatchStem(s),null);
});
