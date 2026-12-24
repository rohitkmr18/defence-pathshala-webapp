import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';

register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(specifier, context, next) {
  try { return await next(specifier, context); }
  catch (e) { if (specifier.startsWith('.') && !/\\.[cm]?[jt]s$/.test(specifier)) return next(specifier + '.ts', context); throw e; }
}`));
const { courseOffer, offerEndLabel, COURSE_PRICE_PAISE, COURSES, SUBJECTS, nextSubject } = await import('../lib/learn/catalogue.ts');
const { pickCourseNudge } = await import('../lib/learn/pyq-nudge.ts');

const at = (iso) => new Date(iso);

test('no offer unless both the original price and the end date are set', () => {
  assert.equal(courseOffer(19900, at('2026-12-20T00:00:00Z'), {}), null);
  assert.equal(courseOffer(19900, at('2026-12-20T00:00:00Z'), { mrp: '39900' }), null);
  assert.equal(courseOffer(19900, at('2026-12-20T00:00:00Z'), { ends: '2026-12-31' }), null);
});

test('a real offer shows the original price and percent off until the last day ends in India', () => {
  const env = { mrp: '39900', ends: '2026-12-31' };
  assert.deepEqual(courseOffer(19900, at('2026-12-20T00:00:00Z'), env), { mrpPaise: 39900, endsOn: '2026-12-31', percentOff: 50 });
  assert.ok(courseOffer(19900, at('2026-12-31T18:00:00Z'), env), 'still on at 11:30 PM IST on the last day');
  assert.equal(courseOffer(19900, at('2026-12-31T18:30:01Z'), env), null, 'gone after midnight IST');
  assert.equal(offerEndLabel('2026-12-31'), '31 Dec');
});

test('an original price at or below the real price, or a bad date, shows nothing', () => {
  assert.equal(courseOffer(19900, at('2026-12-20T00:00:00Z'), { mrp: '19900', ends: '2026-12-31' }), null);
  assert.equal(courseOffer(19900, at('2026-12-20T00:00:00Z'), { mrp: 'abc', ends: '2026-12-31' }), null);
  assert.equal(courseOffer(19900, at('2026-12-20T00:00:00Z'), { mrp: '39900', ends: '31/12/2026' }), null);
  assert.equal(COURSE_PRICE_PAISE, 19900, 'checkout always charges ₹199');
});

const wrong = (topic, n) => Array.from({ length: n }, () => ({ topic, correct: false }));
const right = (topic, n) => Array.from({ length: n }, () => ({ topic, correct: true }));

test('after a PYQ set, the science subject with the most misses gets the free lesson', () => {
  assert.deepEqual(pickCourseNudge([...wrong('Physics', 2), ...right('Physics', 3), ...wrong('Biology/Life Sciences', 3)]), { sku: 'biology', title: 'Biology', wrong: 3, answered: 3 });
  assert.equal(pickCourseNudge([...wrong('Physics', 2), ...right('Physics', 6), ...wrong('Chemistry', 2)]).sku, 'chemistry', 'a tie goes to the weaker subject');
});

test('one miss, a perfect set or another subject suggests nothing', () => {
  assert.equal(pickCourseNudge([]), null);
  assert.equal(pickCourseNudge([...wrong('Physics', 1), ...wrong('Chemistry', 1)]), null);
  assert.equal(pickCourseNudge(right('Physics', 20)), null);
  assert.equal(pickCourseNudge([...wrong('Modern History', 9), ...wrong('ICT & Computing', 9), ...wrong('constructor', 9)]), null);
});

test('the pop-up quotes the price checkout charges', () => {
  const popup = readFileSync(new URL('../components/common/WhatsNewDialog.tsx', import.meta.url), 'utf8');
  assert.ok(popup.includes(`₹${COURSE_PRICE_PAISE / 100} each`));
});

// Regression: the courses page said "Chemistry is coming next" after Chemistry had gone on sale.
test('the next subject is Geography, and never a course already on sale', () => {
  for (const c of COURSES) assert.equal(SUBJECTS.find((s) => s.id === c.sku)?.live, true, c.sku);
  assert.equal(nextSubject()?.title, 'Geography');
  const hub = readFileSync(new URL('../components/learn/LearnHub.tsx', import.meta.url), 'utf8');
  assert.match(hub, /nextSubject\(\)/);
  assert.doesNotMatch(hub, /is coming next/);
});
