const {test}=require('node:test');
const assert=require('node:assert/strict');
const load=require('../test-support/load-ts.cjs')();
const {fullMockOffer,fullMockOrder}=load('frontend/src/lib/mock/full-hub-model.ts');
const U=(id,exam,paper,extras={})=>({id,exam,paper,title:id,code:id,questions:120,durationSeconds:7200,maxMarks:100,coinPrice:40,...extras});
const mocks=[U('AFCAT-01','AFCAT'),U('AFCAT-02','AFCAT'),U('AFCAT-03','AFCAT'),U('GK-01','CDS','cds-gk'),U('EN-01','CDS','cds-english'),U('NDA-M-01','NDA','nda-maths'),U('NDA-M-02-staff','NDA','nda-maths',{draftHref:'/secret-staff-draft'})];
const result={attempted:true,review:'/owned-result',resume:null,score:25,max:100,lastAt:'2026-12-01T00:00:00Z'};
test('AFCAT auto-selects one paper, and next offer does not expose other locked mocks',()=>{
 const view=fullMockOffer(mocks,'AFCAT','cds-gk',new Map([['AFCAT-01',result]]),new Map());
 assert.equal(view.paper,'afcat-full');assert.equal(view.next.id,'AFCAT-02');
 assert.equal(fullMockOrder(view.next.order),'second');assert.equal(view.library.length,1);
 assert.doesNotMatch(JSON.stringify(view),/AFCAT-03|NDA-M-02-staff|GK-01|EN-01|total|inventory/);
});
test('CDS offers only published papers; NDA keeps GAT and Maths without offering a draft',()=>{
 let view=fullMockOffer(mocks,'CDS','cds-maths',new Map(),new Map());
 assert.equal(view.next,null);assert.deepEqual(Array.from(view.groups.find(x=>x.exam==='CDS').papers,x=>x.id),['cds-gk','cds-english']);
 view=fullMockOffer(mocks,'NDA','nda-gat',new Map(),new Map());
 assert.equal(view.next,null);assert.deepEqual(Array.from(view.groups.find(x=>x.exam==='NDA').papers,x=>x.id),['nda-gat','nda-maths']);
 assert.doesNotMatch(JSON.stringify(view),/secret-staff-draft|NDA-M-02/);
});
test('CDS Mathematics is exposed only once published, and offers one eligible full mock',()=>{
 const first=U('MATH-01','CDS','cds-maths',{questions:100,coinPrice:30});
 const second=U('MATH-02','CDS','cds-maths',{questions:100,coinPrice:30});
 const draft={...first,draftHref:'/private-maths'};
 const empty=fullMockOffer([...mocks,draft],'CDS','cds-maths',new Map(),new Map());
 assert.equal(empty.next,null);
 assert.doesNotMatch(JSON.stringify(empty),/private-maths|MATH-01/);
 const live=fullMockOffer([...mocks,first,second],'CDS','cds-maths',new Map(),new Map());
 assert.deepEqual(Array.from(live.groups.find(x=>x.exam==='CDS').papers,x=>x.id),['cds-gk','cds-english','cds-maths']);
 assert.equal(live.next.href,'/mock/cds-maths?testId=MATH-01');
 assert.equal(live.next.durationSeconds,7200);
 assert.equal(live.next.questions,100);
 assert.equal(live.next.coinPrice,30);
 assert.doesNotMatch(JSON.stringify(live),/MATH-02/);
});
test('personal library spans all exams, ordered by purchase time, not selected paper or latest test result',()=>{
 const v=fullMockOffer(mocks,'CDS','cds-gk',new Map([['AFCAT-01',{...result,lastAt:'2026-12-11T18:00:00Z'}]]),new Map([['AFCAT-01','owned'],['EN-01','owned'],['NDA-M-01','owned']]),new Map([['AFCAT-01','2026-12-01T10:00:00Z'],['EN-01','2026-12-02T10:00:00Z'],['NDA-M-01','2026-12-03T10:00:00Z']]));
 assert.deepEqual(Array.from(v.library,x=>x.id),['NDA-M-01','EN-01','AFCAT-01']);assert.equal(v.library[2].review,'/owned-result');assert.equal(v.next.id,'GK-01');
});
test('resume wins over a new offer, unpurchased prices are shown only for the next mock',()=>{
 const v=fullMockOffer(mocks,'AFCAT',undefined,new Map([['AFCAT-02',{...result,review:null,resume:'/afcat/lab?session=known-user-session'}]]),new Map([['AFCAT-02','owned']]));
 assert.equal(v.next.href,'/afcat/lab?session=known-user-session');assert.equal(v.next.coinPrice,undefined);assert.doesNotMatch(JSON.stringify(v),/AFCAT-01|AFCAT-03/);
});

test('RC1 becomes First only within its paper and only after published; legacy UUID, links and scores survive',()=>{
 const legacyGk=U('legacy-gk','CDS','cds-gk',{code:'CDS-GK-M01-V1',title:'CDS GK Full Mock 01'});
 const newGk=U('new-gk','CDS','cds-gk',{code:'CDS-GK-FLAGSHIP-A-RC1',title:'CDS GK Full Mock 01'});
 const legacyEng=U('legacy-eng','CDS','cds-english',{code:'CDS-ENG-M01-V1',title:'CDS English Full Mock 01'});
 const newEng=U('new-eng','CDS','cds-english',{code:'CDS-ENG-FLAGSHIP-A-RC1',title:'CDS English Full Mock 01'});
 const all=[legacyGk,newGk,legacyEng,newEng];
 const older={...result,review:'/mock/cds-gk/original-session'};
 const owned=new Map([['legacy-gk','grandfathered']]);
 const progress=new Map([['legacy-gk',older]]);
 const before=fullMockOffer([legacyGk,{...newGk,draftHref:'/private'}],'CDS','cds-gk',progress,owned);
 assert.equal(before.library[0].title,'CDS GK Full Mock 01');
 assert.equal(before.next,null);
 const fresh=fullMockOffer(all,'CDS','cds-gk',new Map(),new Map());
 assert.equal(fresh.next.id,'new-gk'); assert.equal(fresh.next.order,1);
 const returning=fullMockOffer(all,'CDS','cds-gk',progress,owned);
 assert.equal(returning.next.id,'new-gk'); assert.equal(returning.next.order,1);
 assert.equal(returning.library[0].id,'legacy-gk');
 assert.equal(returning.library[0].title,'CDS GK Full Mock 02');
 assert.equal(returning.library[0].review,older.review);
 assert.equal(returning.library[0].start,'/mock/cds-gk?testId=legacy-gk');
 assert.equal(returning.library[0].score,25);
 assert.equal(legacyGk.title,'CDS GK Full Mock 01');
 const en=fullMockOffer(all,'CDS','cds-english',new Map(),new Map());
 assert.equal(en.next.id,'new-eng');assert.equal(en.next.order,1);
 const onlyNewGk=fullMockOffer(all.filter(x=>x.id!=='new-eng'),'CDS','cds-english',new Map(),new Map([['legacy-eng','owned']]));
 assert.equal(onlyNewGk.library[0].title,'CDS English Full Mock 01');
 const afterFlagship=fullMockOffer(all,'CDS','cds-gk',new Map([['new-gk',result]]),new Map());
 assert.equal(afterFlagship.next.id,'legacy-gk');assert.equal(afterFlagship.next.order,2);
 const resume=fullMockOffer(all,'CDS','cds-gk',new Map([['legacy-gk',{...older,resume:'/mock/cds-gk/active-session'}]]),owned);
 assert.equal(resume.next.id,'legacy-gk');assert.equal(resume.next.href,'/mock/cds-gk/active-session');
 assert.equal(resume.next.resume,true);assert.equal(resume.next.coinPrice,undefined);
});


test('CDS GK Mock 03 keeps its catalogue badge in the focused learner route and follows the previous two papers', () => {
  const { mockCatalogueOrdinal } = load('frontend/src/lib/mock/cds-mock-order.ts');
  const first = U('GK-FIRST','CDS','cds-gk',{code:'CDS-GK-FLAGSHIP-A-RC1',title:'CDS GK Full Mock 01'});
  const second = U('GK-SECOND','CDS','cds-gk',{code:'CDS-GK-M01-V1',title:'CDS GK Full Mock 01'});
  const third = U('GK-THIRD','CDS','cds-gk',{code:'CDS-GK-M03-V1',title:'CDS GK Full Mock 03'});
  assert.equal(mockCatalogueOrdinal(third,1),3);
  const published=[first,second,third];
  assert.equal(fullMockOffer(published,'CDS','cds-gk',new Map(),new Map()).next.id,first.id);
  assert.equal(fullMockOffer(published,'CDS','cds-gk',new Map([[first.id,result]]),new Map()).next.id,second.id);
  const next=fullMockOffer(published,'CDS','cds-gk',new Map([[first.id,result],[second.id,result]]),new Map()).next;
  assert.equal(next.href,'/mock/cds-gk?testId=GK-THIRD');
  assert.equal(next.order,3);
});
