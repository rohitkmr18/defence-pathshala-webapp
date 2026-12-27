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
const { COURSES, sheetCount } = await import('../lib/learn/catalogue.ts');
const { parseQuestion, separateClosingQuestion } = await import('../lib/quiz-statements.ts');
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

test('every course card says how many minutes of video it holds', () => {
  const minutes = [...source('lib/learn/catalogue.ts').matchAll(/videos: (\d+), minutes: (\d+)/g)].map((m) => [+m[1], +m[2]]);
  assert.deepEqual(minutes, [[31, 54], [29, 51], [28, 87]], 'Physics, Biology, Chemistry, from the lesson durations');
  assert.match(source('components/learn/LearnHub.tsx'), /\$\{c\.stats\.minutes\} min/);
  assert.match(source('components/learn/CourseLanding.tsx'), /\$\{c\.stats\.minutes\} minutes in total/);
  assert.match(source('lib/learn/home.ts'), /minutes: c\.stats\.minutes/);
  assert.match(source('components/home/landing/CoursesShowcase.tsx'), /\{course\.minutes\} minutes in total/);
});

test('course cards show modules, video time, revision sheets and MCQs, in that order', () => {
  const card = source('components/learn/LearnHub.tsx').split('function CourseCard')[1];
  const labels = [...card.matchAll(/, "(modules|total video|revision sheets|practice MCQs|video lessons)"\]/g)].map((m) => m[1]);
  assert.deepEqual(labels, ['modules', 'total video', 'revision sheets', 'practice MCQs']);
  assert.deepEqual(COURSES.map(sheetCount), [31, 30, 28], 'the Physics ebook is not counted as a sheet');
});

test('the homepage and the course page count the same revision sheets as the cards', () => {
  assert.match(source('lib/learn/home.ts'), /readings: sheetCount\(c\)/);
  assert.match(source('components/learn/CourseLanding.tsx'), /\$\{sheetCount\(c\)\}`, "revision sheets"/);
});

test('CAPF Paper II is its own page, not a view of Drill and Decode', () => {
  assert.doesNotMatch(source('components/layout/DecodePyqTabs.tsx'), /capf-paper-2/);
  assert.doesNotMatch(source('app/dashboard/capf-paper-2/page.tsx'), /PyqViewSwitch/);
  assert.doesNotMatch(source('components/layout/DashboardShell.tsx'), /current === "capf2"/, 'the phone bar does not mark PYQs for it');
  assert.match(source('components/layout/DashboardSidebar.tsx'), /key: "capf2", name: "CAPF Paper II"/, 'it stays in the sidebar');
});

// Regression: 23 December quiz, question 3. "2002." was taken for a statement number.
test('a year that ends a quiz statement does not split it', () => {
  const q = parseQuestion('With reference to the CCI, consider the following statements:\n1. It is established under the Competition Act, 2002.\n2. Section 4 deals with abuse of dominant position.\n3. The Act prohibits a dominant position.\nWhich of the statements given above are correct?');
  assert.deepEqual(q.statements, ['It is established under the Competition Act, 2002.', 'Section 4 deals with abuse of dominant position.', 'The Act prohibits a dominant position.']);
  assert.equal(q.prompt, 'Which of the statements given above are correct?');
  const oneLine = parseQuestion('Consider the following countries: 1. India 2. Japan 3. Germany 4. China. Which of the above are members of the G20?');
  assert.deepEqual(oneLine.statements, ['India', 'Japan', 'Germany', 'China.']);
  const otherWords = parseQuestion('Consider the following groupings:\n\n1. G7\n2. NATO\n\nIndia and Canada are both members of which of the above?');
  assert.deepEqual([otherWords.statements, otherWords.prompt], [['G7', 'NATO'], 'India and Canada are both members of which of the above?']);
  assert.deepEqual(parseQuestion('Which river is longest?'), { intro: null, statements: [], prompt: 'Which river is longest?' });
});

test('the closing question of a daily quiz is not swallowed by the last statement', () => {
  const tight = 'Consider the following statements:\n1. First.\n2. Second.\nWhich of the statements given above is/are correct?';
  assert.equal(separateClosingQuestion(tight), 'Consider the following statements:\n1. First.\n2. Second.\n\nWhich of the statements given above is/are correct?');
  for (const same of ['A plain question?', '1. One\n2. Two', 'Intro:\n\n1. One\n2. Two\n\nSelect the answer:']) assert.equal(separateClosingQuestion(same), same);
});
