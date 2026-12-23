import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(specifier, context, next) {
  try { return await next(specifier, context); }
  catch (e) { if (specifier.startsWith('.') && !/\\.[cm]?[jt]s$/.test(specifier)) return next(specifier + '.ts', context); throw e; }
}`));
const { courseOffer, offerEndLabel, COURSE_PRICE_PAISE } = await import('../lib/learn/catalogue.ts');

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
