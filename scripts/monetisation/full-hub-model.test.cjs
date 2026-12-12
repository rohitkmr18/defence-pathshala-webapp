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
test('personal library spans all exams, ordered by purchase time, not selected paper or latest test result',()=>{
 const v=fullMockOffer(mocks,'CDS','cds-gk',new Map([['AFCAT-01',{...result,lastAt:'2026-12-11T18:00:00Z'}]]),new Map([['AFCAT-01','owned'],['EN-01','owned'],['NDA-M-01','owned']]),new Map([['AFCAT-01','2026-12-01T10:00:00Z'],['EN-01','2026-12-02T10:00:00Z'],['NDA-M-01','2026-12-03T10:00:00Z']]));
 assert.deepEqual(Array.from(v.library,x=>x.id),['NDA-M-01','EN-01','AFCAT-01']);assert.equal(v.library[2].review,'/owned-result');assert.equal(v.next.id,'GK-01');
});
test('resume wins over a new offer, unpurchased prices are shown only for the next mock',()=>{
 const v=fullMockOffer(mocks,'AFCAT',undefined,new Map([['AFCAT-02',{...result,review:null,resume:'/afcat/lab?session=known-user-session'}]]),new Map([['AFCAT-02','owned']]));
 assert.equal(v.next.href,'/afcat/lab?session=known-user-session');assert.equal(v.next.coinPrice,undefined);assert.doesNotMatch(JSON.stringify(v),/AFCAT-01|AFCAT-03/);
});
