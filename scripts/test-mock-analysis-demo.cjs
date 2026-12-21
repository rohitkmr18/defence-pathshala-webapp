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
  // Mocks keeps its premium chip outside the Learn pilot; in the pilot a divider sets the paid tabs apart.
  assert.match(shell, /const premium = !LEARN_PILOT && tab\.key === "mocks"/);
  assert.match(shell, /\{active && <span aria-hidden className="absolute top-0 h-\[3px\] w-8 rounded-b bg-brass"/, 'active indicator kept');
  assert.match(shell, /aria-current=\{active \? "page" : undefined\}/);
  assert.match(shell, /focus-visible:outline-brass-soft!/);
  assert.match(shell, /\{tab\.label\}/, 'visible text label is the accessible name');
  assert.equal((shell.match(/label: "Mocks"/g) || []).length, 1);
});
test('closed demo shows proof of value, labelled illustrative, and is the anchor target', () => {
  const out = html('cds-gk');
  assert.match(out, /id="analysis-demo"/);
  const closedStrip = out.slice(out.indexOf('<summary'), out.indexOf('</summary>'));
  assert.ok(closedStrip.length > 0, 'proof sits inside <summary> so it shows while the details is closed');
  assert.match(closedStrip, /group-open:hidden/, 'strip hides once the card is open');
  assert.match(closedStrip, /Example: 50\.00 net/);
  assert.match(closedStrip, /Illustrative, not a real result/);
});
test('hub hero: outcome, concrete promise, honest paid terms, anchors, no forbidden claims', () => {
  const page = fs.readFileSync('frontend/src/app/mock-tests/page.tsx', 'utf8');
  assert.match(page, /<h1[^>]*>Defence Exam Mock Tests for NDA, CDS, AFCAT and CAPF<\/h1>/, 'the heading names every supported exam');
  for (const t of ['Real timer', 'Negative marking', 'Topic and time breakdown', 'Explanations and priorities']) assert.ok(page.includes(t), t);
  assert.match(page, /id="available-mocks"/);
  assert.match(page, /showWallet \? "\/\/ Mock tests" : "\/\/ Free mock tests"/, 'no "free" when the wallet is on');
  assert.match(page, /loadRechargePacks\(\)/); // enabled packs are loaded server-side, for guests too
  const hero = page.slice(page.indexOf('<header'), page.indexOf('</header>'));
  assert.doesNotMatch(hero, /\b(rank|percentile|guarantee|improve your score|boost|increase your score|topper)\b/i);
  assert.doesNotMatch(hero, /sample question/i);
  assert.match(page, /title: "Defence Exam Mock Tests: NDA, CDS, AFCAT & CAPF"/, 'search title includes all supported exams without a free claim');
  assert.match(page, /showDemo=\{showDemo\}/, "there is one hub-owned analysis card");
  const hub=fs.readFileSync('frontend/src/components/mock/MocksHub.tsx','utf8');
  assert.match(hub, /rechargePacks\.map\(/, "every enabled pack is listed in rupees");
  assert.match(hub, /const demoPaper=data\.paper \|\| "cds-gk"/, "use a default before a paper is picked");
  assert.match(hub, /<MockAnalysisDemo paper=\{demoPaper\} \/>/, "the selected paper gets an appropriate example");
  assert.match(hub, /Coins unlock mocks\. Rupees buy a wallet top-up, not an individual mock/);
  const sections = ['Choose your exam', 'Coins &amp; top-up', '<MockAnalysisDemo paper', 'Previous attempts'].map(label => hub.indexOf(label));
  assert.ok(sections.every((i, n) => i >= 0 && (!n || i > sections[n-1])), "selection, pricing, analysis, then history");
});
test('hero actions: anchors work without script, reduced motion respected, keyboard focus moves', () => {
  const src = fs.readFileSync('frontend/src/components/mock/HubHeroActions.tsx', 'utf8');
  assert.match(src, /href="#available-mocks"/);
  assert.match(src, /href="#analysis-demo"/);
  assert.match(src, /prefers-reduced-motion: reduce/);
  assert.match(src, /behavior: reducedMotion\(\) \? "auto" : "smooth"/);
  assert.match(src, /focus\(\{ preventScroll: true \}\)/);
  assert.match(src, /illustrative example/);
});
test('Mocks tab motion: press feedback plus one-time accents, none infinite, all off under reduced motion', () => {
  const shell = fs.readFileSync('frontend/src/components/layout/DashboardShell.tsx', 'utf8');
  assert.match(shell, /motion-safe:group-active:scale-90/);
  assert.match(shell, /dp-tab-settle/); assert.match(shell, /dp-tab-ring/);
  const css = fs.readFileSync('frontend/src/app/globals.css', 'utf8');
  for (const name of ['dp-tab-settle', 'dp-tab-ring']) {
    const rule = css.match(new RegExp(`\\.${name} \\{[^}]*\\}`))[0];
    assert.match(rule, / 1 both| 1 both;/); assert.doesNotMatch(rule, /infinite/);
  }
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.dp-tab-settle, \.dp-tab-ring \{ animation: none; \} \}/);
});
test('briefing states the coin cost honestly and the hub labels locked starts', () => {
  const cat = fs.readFileSync('frontend/src/components/mock/MockCatalogue.tsx', 'utf8');
  assert.match(cat, /<BriefingCost price=\{coinPrices\?\.\[briefing\.id\]\}/);
  assert.match(cat, /uses \$\{price\} coins from your wallet\. You’ll be asked to confirm before anything is spent/);
  assert.match(cat, /already included\. Starting or retaking it won’t use any coins/);
  const dialogSrc = cat.slice(cat.indexOf('<dialog'), cat.indexOf('</dialog>'));
  assert.doesNotMatch(dialogSrc, /bg-\[#081b35\]|bg-blue-600|text-blue-300/, 'briefing uses the ink/brass palette');
  const hub = fs.readFileSync('frontend/src/components/mock/MocksHub.tsx', 'utf8');
  assert.match(hub, /next\.coinPrice\?"Unlock and start your mock":"Start your mock"/);
  const model=fs.readFileSync('frontend/src/lib/mock/full-hub-model.ts','utf8');
  assert.match(model, /coinPrice:!p\?\.resume&&!retained\(access\.get\(upNext\.id\)\)&&access\.get\(upNext\.id\)!=="admin"\?upNext\.coinPrice:undefined/, 'existing access and resumable mocks do not ask for coins');
});

test('full mocks offer the next published paper and keep completed attempts in history', () => {
  const {nextMockForPaper} = load('frontend/src/lib/mock/queue.ts');
  const papers = [{id:'afcat-1'}, {id:'afcat-2'}, {id:'afcat-3', draftHref:'/draft'}];
  const firstDone = new Map([['afcat-1',{completed:1}]]);
  const next = nextMockForPaper(papers, firstDone);
  assert.equal(next.next.id, 'afcat-2');
  assert.deepEqual(next.previous.map(p=>p.id), ['afcat-1']);
  assert.equal(nextMockForPaper(papers, new Map([['afcat-2',{completed:0,inProgressHref:'/resume'}]])).next.id,'afcat-2');
  assert.equal(nextMockForPaper(papers, new Map([...firstDone,['afcat-2',{completed:1}]])).next, null);
});

test('NDA preview guard rejects production and unflagged staging', () => {
  const {isNdaMathsPreview,MOCK_STAGING_PROJECT,MOCK_PRODUCTION_PROJECT}=load('frontend/src/lib/mock/project-guard.ts');
  const env={VERCEL_ENV:'preview', DP_NDA_MATHS_PREVIEW:'1',NEXT_PUBLIC_SUPABASE_URL:'https://'+MOCK_STAGING_PROJECT+'.supabase.co'};
  assert.equal(isNdaMathsPreview(env),true);
  assert.equal(isNdaMathsPreview({...env,DP_NDA_MATHS_PREVIEW:''}),false);
  assert.equal(isNdaMathsPreview({...env,VERCEL_ENV:'production'}),false);
  assert.equal(isNdaMathsPreview({...env,NEXT_PUBLIC_SUPABASE_URL:'https://'+MOCK_PRODUCTION_PROJECT+'.supabase.co'}),false);
});
test('NDA Hindi preserves answer letters and switches question, options and context without keys', () => {
  const {sanitizeMockQuestion,localizeMockQuestion}=load('frontend/src/lib/mock/serialize.ts');
  const q=sanitizeMockQuestion('test',1,'Algebra',{text:'English',bilingual:{en:'English',hi:'हिन्दी'},shared_context_id:'ctx',shared_context:{en:'Read this',hi:'निर्देश'},correct_option:'A'},['1 only','2 only','Both 1 and 2','Neither 1 nor 2']);
  const hi=localizeMockQuestion(q,'hi');
  assert.equal(hi.stem.text,'हिन्दी');assert.equal(hi.stem.passage.text,'निर्देश');
  assert.equal(hi.options.map(o=>o.key).join(''),'ABCD'); assert.equal(hi.options[0].text,'केवल 1');
  assert.equal(hi.correct_option,undefined); assert.equal(q.options[0].text,'1 only');
  assert.equal(localizeMockQuestion({...q,options:[{key:'A',text:'$y=x^2$ for $-1<x<-1/2$, then $y=x^4$'}]},'hi').options[0].text,'$-1<x<-1/2$ के लिए $y=x^2$, फिर $y=x^4$');
});

test('a sealed production release never takes the free preview path', () => {
  const {sectionalRuntime, sectionalAttemptsAllowed} = load('frontend/src/lib/mock/sectional-runtime.ts');
  const {MOCK_STAGING_PROJECT,MOCK_PRODUCTION_PROJECT,ndaMathsAvailable}=load('frontend/src/lib/mock/project-guard.ts');
  const paid={VERCEL_ENV:'production', NEXT_PUBLIC_SUPABASE_URL:'https://'+MOCK_PRODUCTION_PROJECT+'.supabase.co', DP_WALLET_ENABLED:'true', DP_WALLET_PRODUCTION_ENABLED:'true', DP_SECTIONALS_PRODUCTION:'1', DP_SECTIONALS_ATTEMPT_UI:'1', DP_SECTIONALS_RELEASE_ID:'dp-sec-prod-20261211-r1'};
  const qaId='684cba2b-3d05-4a17-8112-0dab0eeb3275', learner='de43924a-b6a7-49d4-aaf6-91a385e0bed7';
  assert.equal(sectionalRuntime(paid).startRpc,'dp_sectional_start');
  assert.equal(sectionalRuntime({...paid,DP_SECTIONALS_LEARNER_PREVIEW:'1'}).learnerPreview,false);
  assert.equal(sectionalAttemptsAllowed(learner,{...paid,DP_SECTIONALS_QA_USER_IDS:qaId}),true);
  for(const bad of [
    {...paid,DP_SECTIONALS_PRODUCTION:''},{...paid,DP_WALLET_PRODUCTION_ENABLED:''},
    {...paid,DP_SECTIONALS_ATTEMPT_UI:''},{...paid,VERCEL_ENV:'preview'},
    {...paid,DP_SECTIONALS_RELEASE_ID:'dp-sec-20261211-playable'},
    {...paid,NEXT_PUBLIC_SUPABASE_URL:'https://'+MOCK_STAGING_PROJECT+'.supabase.co'},
  ]) assert.equal(sectionalRuntime(bad),null);
  const preview={...paid,VERCEL_ENV:'preview',NEXT_PUBLIC_SUPABASE_URL:'https://'+MOCK_STAGING_PROJECT+'.supabase.co',DP_SECTIONALS_RELEASE_ID:'dp-sec-20261211-playable',DP_SECTIONALS_PREVIEW:'1',DP_SECTIONALS_QA_USER_IDS:qaId,DP_SECTIONALS_LEARNER_PREVIEW:'1'};
  assert.equal(sectionalRuntime(preview).startRpc,'dp_sectional_preview_start');
  assert.equal(sectionalAttemptsAllowed(learner,preview),false);
  assert.equal(sectionalAttemptsAllowed(qaId,preview),true);
  assert.equal(sectionalRuntime({...preview,DP_SECTIONALS_RELEASE_ID:paid.DP_SECTIONALS_RELEASE_ID}),null);
  assert.equal(ndaMathsAvailable(paid),false);
  assert.equal(ndaMathsAvailable({...paid,DP_NDA_MATHS_PRODUCTION:'1',MOCK_PRODUCTION_ENABLED:'true'}),true);
});
