import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';

register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(specifier, context, next) {
  try { return await next(specifier, context); }
  catch (e) { if (specifier.startsWith('.') && !/\\.[cm]?[jt]s$/.test(specifier)) return next(specifier + '.ts', context); throw e; }
}`));
const { decodeExams, buildExploreUrl, parseFiltersFromSearchParams } = await import('../lib/question-filters.ts');
const { scienceInterest } = await import('../lib/learn/science-interest.ts');
const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

// Regression: after a CAPF drill, the Decode overview showed CDS figures above CAPF filters.
test('every Decode panel reads the exams from the URL', () => {
  const bank = ['CAPF-AC', 'CDS'];
  assert.deepEqual(decodeExams(['CAPF-AC'], bank), ['CAPF-AC']);
  assert.deepEqual(decodeExams(['CAPF'], bank), ['CAPF-AC'], 'older links use the short name');
  assert.deepEqual(decodeExams([], bank), bank, 'no choice shows every exam');
  assert.deepEqual(decodeExams(['NDA'], bank), bank, 'an exam this paper does not have never empties the page');
  const url = buildExploreUrl({ exams: ['CAPF-AC'] });
  assert.deepEqual(parseFiltersFromSearchParams(new URL(url, 'https://dp.test').searchParams).exams, ['CAPF-AC']);
  for (const file of ['components/decode/DecodeOverview.tsx', 'components/question-bank/QuestionBankExplorer.tsx']) {
    assert.match(source(file), /decodeExams\(context\.exams/, file);
  }
});

test('Paper II topics offer evaluation only while it is open, and then open the evaluator', () => {
  const browser = source('components/public/CapfPaper2Browser.tsx');
  assert.match(browser, /\{canEvaluate && \(\s*<Link href=\{`\/dashboard\/capf-paper-2\?tab=evaluate&/);
  assert.match(source('app/dashboard/capf-paper-2/page.tsx'), /canEvaluate=\{evaluatorLive\}/);
  assert.match(source('components/public/CapfPaper2Archive.tsx'), /canEvaluate = capfEvaluationOpen\(\)/);
});

test('course copy matches the sheets and the exams', () => {
  for (const file of ['components/learn/LearnHub.tsx', 'lib/learn/catalogue.ts']) {
    assert.doesNotMatch(source(file), /one-page revision/i, file);
    assert.doesNotMatch(source(file), /UPSC asks/i, `${file}: AFCAT is not a UPSC exam`);
  }
});

test('a guest is offered the lesson for the science they practised', () => {
  const S = 'Science & Technology';
  assert.equal(scienceInterest({ subjects: [S], topics: ['Physics'] }), 'physics');
  assert.equal(scienceInterest({ subjects: [S], topics: ['Biology/Life Sciences', 'ICT & Computing'] }), 'biology');
  assert.equal(scienceInterest({ subjects: [S], topics: ['Physics', 'Chemistry'] }), 'science');
  assert.equal(scienceInterest({ subjects: ['History', S], topics: [] }), 'science');
  assert.equal(scienceInterest({ subjects: [S], topics: ['ICT & Computing'] }), null);
  assert.equal(scienceInterest({ subjects: ['History'], topics: [] }), null);
});
