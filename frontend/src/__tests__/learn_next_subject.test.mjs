import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Regression: the Learn page said "Chemistry is coming next" after Chemistry had gone on sale.
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const catalogue = read('../lib/learn/catalogue.ts');
const subjects = [...catalogue.matchAll(/\{ id: "(\w+)", title: "(\w+)", live: (true|false) \}/g)].map(([, id, title, live]) => ({ id, title, live: live === 'true' }));
const skus = [...catalogue.matchAll(/^ {4}sku: "(\w+)",$/gm)].map(([, sku]) => sku);

test('every course on sale is a live subject, and the next subject is not one of them', () => {
  assert.ok(skus.length >= 3 && subjects.length > skus.length);
  for (const sku of skus) assert.equal(subjects.find((s) => s.id === sku)?.live, true, sku);
  const next = subjects.find((s) => !s.live);
  assert.equal(next?.title, 'Geography');
  assert.ok(!skus.includes(next.id));
});

test('pages read the next subject from the catalogue instead of naming one', () => {
  for (const path of ['../components/learn/LearnHub.tsx', '../components/home/landing/CoursesShowcase.tsx']) {
    assert.doesNotMatch(read(path), /(Physics|Chemistry|Biology|Geography) is coming next/, path);
  }
});
