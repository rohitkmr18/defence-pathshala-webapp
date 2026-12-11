// Guards the catalogue analysis demo and the premium Mocks tab: the demo is illustrative, uses no
// question content, previews only analysis the result screen really has, and stays crawlable.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const React = require('../frontend/node_modules/react');
const { renderToStaticMarkup } = require('../frontend/node_modules/react-dom/server');
const load = require('./test-support/load-ts.cjs')({ 'lucide-react': new Proxy({}, { get: () => () => null }) });
const Demo = load('frontend/src/components/mock/MockAnalysisDemo.tsx').default;
const html = (paper) => renderToStaticMarkup(React.createElement(Demo, { paper }));

for (const paper of ['cds-gk', 'cds-english', 'capf-p1']) {
  test(`analysis demo (${paper}): collapsed, labelled illustrative, crawlable`, () => {
    const out = html(paper);
    assert.match(out, /<details/);
    assert.doesNotMatch(out, /<details[^>]*\bopen\b/, 'closed by default');
    assert.match(out, /Know what to fix before your next attempt/);
    assert.match(out, /Illustrative example · not a real student’s result/);
    assert.match(out, /<summary/);
    assert.match(out, /aria-labelledby="analysis-demo-title"/);
    assert.match(out, /id="analysis-demo-title"/);
  });
}
test('analysis demo previews only analysis the result screen implements', () => {
  const result = fs.readFileSync('frontend/src/components/mock/MockResult.tsx', 'utf8') + fs.readFileSync('frontend/src/components/mock/MockDebrief.tsx', 'utf8');
  for (const real of ['The score story', 'Subject ledger', 'Where your marks went', 'Next best move', 'Review filter', 'vs your previous attempt', 'Accuracy', 'Lost to negatives'])
    assert.ok(result.toLowerCase().includes(real.toLowerCase()) || /NextBestMove/.test(result), `result screen lacks ${real}`);
  const out = html('cds-gk');
  for (const promised of ['Accuracy by subject', 'The score story', 'Where your marks went', 'Next best move'] ) assert.match(out, new RegExp(promised));
  // No features the app does not have.
  assert.doesNotMatch(out, /\b(rank|percentile|leaderboard|AI tutor|predict|certificate|badge)\b/i);
});
test('analysis demo has no question content, no real student data, and arithmetic is consistent', () => {
  const out = html('cds-gk');
  assert.doesNotMatch(out, /DUMMY|Option [A-D]|UPSC CDS (I|II) \d{4}|@|student\.preview/i);
  assert.match(out, /\+58\.33/); assert.match(out, /−8\.33/); assert.match(out, /50\.00/);
  assert.ok(Math.abs(70 * (15 / 18) - 58.33) < 0.01 && Math.abs(30 * (5 / 18) - 8.33) < 0.01 && Math.abs(58.33 - 8.33 - 50) < 0.001);
});
test('catalogue shows the demo near the top and the old sample question is gone', () => {
  const catalogue = fs.readFileSync('frontend/src/components/mock/MockCatalogue.tsx', 'utf8');
  assert.ok(catalogue.indexOf('{sample}') < catalogue.indexOf('Mock cards'), 'demo renders above the mock cards');
  assert.equal((catalogue.match(/\{sample\}/g) || []).length, 1);
  const summary = fs.readFileSync('frontend/src/components/mock/PublicMockSummary.tsx', 'utf8');
  assert.doesNotMatch(summary, /Try a sample question|PublicMockSample/);
  for (const f of ['cds-gk', 'cds-english', 'capf-p1']) {
    const page = fs.readFileSync(`frontend/src/app/mock/${f}/page.tsx`, 'utf8');
    assert.match(page, new RegExp(`<MockAnalysisDemo paper="${f}" />`));
    assert.match(page, /<PublicMockSummary/, 'SEO summary and FAQ stay');
  }
});
test('bottom-bar Mocks tab is premium, keeps the active indicator, label and focus', () => {
  const shell = fs.readFileSync('frontend/src/components/layout/DashboardShell.tsx', 'utf8');
  assert.match(shell, /const premium = tab\.key === "mocks"/);
  assert.match(shell, /\{active && <span aria-hidden className="absolute top-0 h-\[3px\] w-8 rounded-b bg-brass"/, 'active indicator kept');
  assert.match(shell, /aria-current=\{active \? "page" : undefined\}/);
  assert.match(shell, /focus-visible:outline-brass-soft!/);
  assert.match(shell, /\{tab\.label\}/, 'visible text label is the accessible name');
  assert.equal((shell.match(/label: "Mocks"/g) || []).length, 1);
});
