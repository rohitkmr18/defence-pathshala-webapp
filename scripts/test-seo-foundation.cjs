const { test } = require('node:test');
const assert = require('node:assert/strict');
const createLoader = require('./test-support/load-ts.cjs');
function setup({ rows = [], failAt = -1, key = 'fixture' } = {}) {
  let page = 0;
  const client = { from() {
    const q = { select(){return q}, eq(){return q}, in(){return q}, order(){return q}, ilike(){return q},
      range(){ const i=page++; return Promise.resolve(i === failAt ? {error: new Error('private upstream detail')} : {data: rows.slice(i*1000,(i+1)*1000)}); } };
    return q;
  } };
  return createLoader({ 'next/cache': { unstable_cache: fn => fn }, '@supabase/supabase-js': { createClient: () => client } },
    { process: {env: {NEXT_PUBLIC_SUPABASE_ANON_KEY: key}} })('frontend/src/lib/seo-data.ts');
}
const row = (extra={}) => ({exam:'CDS',year:2026,subject:'History',topic:'Modern History',...extra});
test('sitemap excludes unsupported exams, invalid years, empty/numeric slugs and deduplicates',()=>{
  const api=setup();
  const routes=api.eligibleSeoRoutesFromRows([row(), row(), row({exam:'AFCAT'}), row({exam:'CAPF AC'}), row({year:NaN}),row({year:12}),row({subject:'!!!'}),row({subject:'2026'})]);
  assert.equal(new Set(routes.map(r=>r.path)).size,routes.length);
  assert.deepEqual(Array.from(routes,r=>r.path).sort(),['/exams/cds','/pyqs/cds','/pyqs/cds/2026','/pyqs/cds/2026/history','/pyqs/cds/history'].sort());
});
test('NDA is a supported archive with its own exam and PYQ routes',()=>{
  const api=setup();
  assert.equal(api.slugToExam('nda'),'NDA');
  assert.equal(api.examToSlug('NDA'),'nda');
  const paths=Array.from(api.eligibleSeoRoutesFromRows([row({exam:'NDA',subject:'Trigonometry',topic:'Heights and Distances',paperTab:'nda-maths'})]),r=>r.path).sort();
  assert.deepEqual(paths,['/exams/nda','/pyqs/nda','/pyqs/nda/2026','/pyqs/nda/2026/trigonometry','/pyqs/nda/trigonometry'].sort());
});
test('topic threshold is retained and punctuation-only topics excluded',()=>{
  const paths=setup().eligibleSeoRoutesFromRows([...Array.from({length:10},()=>row()), ...Array.from({length:10},()=>row({topic:'!!!'}))]).map(r=>r.path);
  assert.ok(paths.includes('/pyqs/cds/history/modern-history'));
  assert.ok(!paths.some(p=>p.endsWith('/')));
  assert.ok(!setup().eligibleSeoRoutesFromRows([row()]).some(r=>r.path.endsWith('/modern-history')));
});
test('metadata read fails closed on first or later page and missing credentials',async()=>{
  await assert.rejects(setup({failAt:0}).getCachedQuestionsMeta(),/query failed/);
  await assert.rejects(setup({rows:Array.from({length:1000},()=>row()),failAt:1}).getCachedQuestionsMeta(),/query failed/);
  await assert.rejects(setup({key:''}).getCachedQuestionsMeta(),/unavailable/);
});
test('subject archive cannot publish a partial successful page',async()=>{
  await assert.rejects(setup({rows:Array.from({length:1000},()=>row()),failAt:1}).getSubjectArchive('CDS','History'),/query failed/);
});
test('sitemap propagates PYQ failure instead of publishing static-only success',async()=>{
 const load=createLoader({'@/lib/mock/project-guard':{ndaMathsAvailable:()=>true,ndaGatAvailable:()=>true},'@/lib/seo-data':{getAllEligibleSeoRoutes:async()=>{throw Error('unavailable')}},'@/lib/knowledge-hub':{getPublishedKnowledgeInventory:async()=>[]},'@/lib/current-affairs-sitemap':{getPublishedCurrentAffairsEditions:async()=>[],toLastModified:()=>undefined}});
 await assert.rejects(load('frontend/src/app/sitemap.ts').default(),/unavailable/);
});
test('page metadata gives matching canonical and social identity',()=>{
 const {pageMetadata}=createLoader()('frontend/src/lib/seo-metadata.ts');
 for(const exam of ['cds','capf']) {
  const m=pageMetadata({title:'PYQs',description:'Available questions',path:`/pyqs/${exam}`});
  assert.equal(m.alternates.canonical,`/pyqs/${exam}`);assert.equal(m.openGraph.title,m.twitter.title);assert.equal(m.description,m.twitter.description);
 }
});
test('reporting supports exact page/query/device and rejects malformed filters',()=>{
 const {searchConsoleOptions:f}=createLoader()('frontend/src/lib/search-console-options.ts');
 const options=f(new URLSearchParams('dimensions=query,device&page_equals=https://www.defencepathshala.in/pyqs/cds&start_date=2026-10-01&end_date=2026-10-28&start_row=1000'));
 assert.equal(options.pageContains,undefined);assert.equal(options.startRow,1000);assert.deepEqual(Array.from(options.dimensions),['query','device']);
 for(const input of ['dimensions=query,query','dimensions=secret','page_equals=https://evil.test/','start_date=2026-02-30&end_date=2026-03-02','start_date=2026-10-01','start_row=-1'])assert.throws(()=>f(new URLSearchParams(input)));
});

test('prototype names are not supported exam routes',()=>{
 const api=setup();for(const value of ['__proto__','constructor','toString','afcat'])assert.equal(api.slugToExam(value),null);
});

test('article identity links to publisher and safely serializes editorial input',()=>{
 const {articleSchema,serializeJsonLd,ORGANIZATION_ID}=createLoader()('frontend/src/lib/seo-schema.ts');
 const schema=articleSchema({path:'/current-affairs/2026-11-06',headline:'Test </script><script>alert(1)</script>',citations:['https://example.org/source','https://example.org/source','javascript:alert(1)']});
 assert.equal(schema.publisher['@id'],ORGANIZATION_ID);
 assert.equal(schema.mainEntityOfPage,'https://www.defencepathshala.in/current-affairs/2026-11-06');
 assert.equal(schema.citation.length,1);
 assert.ok(!serializeJsonLd(schema).includes('</script>'));
 assert.equal(JSON.parse(serializeJsonLd(schema)).headline,schema.headline);
 assert.equal(schema.datePublished,undefined); // Edition date is not a verified publication timestamp.
});
test('ebook schema uses catalogue facts without inventing personal authorship',()=>{
 const {bookSchema}=createLoader()('frontend/src/lib/seo-schema.ts');
 const schema=bookSchema({slug:'economy-decoded',title:'Economy Decoded',description:'Revision',publishedOn:'2026-11-12',pageCount:50});
 assert.equal(schema['@type'],'Book');assert.equal(schema.numberOfPages,50);
 assert.equal(schema.url,'https://www.defencepathshala.in/library/economy-decoded');
 assert.equal(schema.author,undefined);assert.equal(schema.isAccessibleForFree,true);
});
test('Current Affairs source failure cannot publish a truncated sitemap',async()=>{
 const load=createLoader({'@/lib/mock/project-guard':{ndaMathsAvailable:()=>true,ndaGatAvailable:()=>true},'@/lib/seo-data':{getAllEligibleSeoRoutes:async()=>[]},'@/lib/knowledge-hub':{getPublishedKnowledgeInventory:async()=>[]},'@/lib/current-affairs-sitemap':{getPublishedCurrentAffairsEditions:async()=>{throw Error('CA unavailable')},toLastModified:()=>undefined}});
 await assert.rejects(load('frontend/src/app/sitemap.ts').default(),/CA unavailable/);
});

test('Knowledge Hub public listing is included in sitemap only with published inventory',async()=>{
 const load=createLoader({'@/lib/mock/project-guard':{ndaMathsAvailable:()=>true,ndaGatAvailable:()=>true},'@/lib/seo-data':{getAllEligibleSeoRoutes:async()=>[]},'@/lib/knowledge-hub':{getPublishedKnowledgeInventory:async()=>[{slug:'cds-strategy',published_at:'2026-11-17T00:00:00Z',updated_at:null}]},'@/lib/current-affairs-sitemap':{getPublishedCurrentAffairsEditions:async()=>[],toLastModified:value=>value?new Date(value):undefined}});
 const entries=await load('frontend/src/app/sitemap.ts').default();
 assert.ok(entries.some(row=>row.url==='https://www.defencepathshala.in/learn'));
 assert.ok(entries.some(row=>row.url==='https://www.defencepathshala.in/learn/cds-strategy'));
});
test('Knowledge Hub outage fails sitemap closed',async()=>{
 const load=createLoader({'@/lib/mock/project-guard':{ndaMathsAvailable:()=>true,ndaGatAvailable:()=>true},'@/lib/seo-data':{getAllEligibleSeoRoutes:async()=>[]},'@/lib/knowledge-hub':{getPublishedKnowledgeInventory:async()=>{throw Error('knowledge upstream unavailable')}},'@/lib/current-affairs-sitemap':{getPublishedCurrentAffairsEditions:async()=>[],toLastModified:()=>undefined}});
 await assert.rejects(load('frontend/src/app/sitemap.ts').default(),/knowledge upstream unavailable/);
});

test('official NDA exam guide stays available without NDA practice inventory', async () => {
  let availability = [];
  const load = createLoader({
    'next/navigation': { notFound() { throw Error('unexpected 404'); } },
    '@/components/public/NdaExamGuide': 'NdaExamGuide',
    '@/components/public/CapfExamGuide': 'CapfExamGuide',
    '@/lib/seo-data': {
      slugToExam: slug => slug === 'nda' ? 'NDA' : null,
      getExamCoverage: () => { throw Error('NDA metadata must not require inventory'); },
      getNdaPaperAvailability: async () => availability,
    },
  });
  const route = load('frontend/src/app/exams/[exam]/page.tsx');
  const params = Promise.resolve({ exam: 'nda' });
  const meta = await route.generateMetadata({ params });
  assert.equal(meta.alternates.canonical, 'https://www.defencepathshala.in/exams/nda');
  assert.match(meta.title, /NDA Exam Pattern 2027/);
  const page = await route.default({ params });
  assert.equal(page.type, 'NdaExamGuide');
  assert.equal(page.props.mathsAvailable, false);
  assert.equal(page.props.gatAvailable, false);
  availability = [{ tab: 'nda-gat', count: 1 }];
  const partial = await route.default({ params });
  assert.equal(partial.props.mathsAvailable, false);
  assert.equal(partial.props.gatAvailable, true);
});

test('NDA paper landings and sample pages are in the sitemap only while the paper is live',async()=>{
 const base={'@/lib/seo-data':{getAllEligibleSeoRoutes:async()=>[]},'@/lib/knowledge-hub':{getPublishedKnowledgeInventory:async()=>[]},'@/lib/current-affairs-sitemap':{getPublishedCurrentAffairsEditions:async()=>[],toLastModified:()=>undefined}};
 const urls=async(live)=>(await createLoader({...base,'@/lib/mock/project-guard':{ndaMathsAvailable:()=>live,ndaGatAvailable:()=>live}})('frontend/src/app/sitemap.ts').default()).map(e=>e.url);
 const on=await urls(true), off=await urls(false);
 for (const path of ['/afcat/sample-questions','/mock-tests/nda/sample-questions']) { assert.ok(on.includes(`https://www.defencepathshala.in${path}`)); assert.ok(off.includes(`https://www.defencepathshala.in${path}`)); }
 for (const path of ['/mock/nda-maths','/mock/nda-gat']) { assert.ok(on.includes(`https://www.defencepathshala.in${path}`)); assert.ok(!off.includes(`https://www.defencepathshala.in${path}`)); }
});
