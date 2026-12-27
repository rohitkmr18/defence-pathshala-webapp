// Exercises the real Next route handlers with synthetic auth, DB and provider doubles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

const src = new URL('../', import.meta.url).href;
const stubs = {
  '@/lib/capf-p2-server': `
    const f=()=>globalThis.dpCapfFixture;
    export class EvaluatorBusy extends Error {}
    export class EvaluatorUnavailable extends Error {}
    export async function capfP2User(){ f().calls.auth++;return f().user; }
    export function capfP2DailyLimit(){return 3;}
    export function capfP2Model(){return 'fixture';}
    export function capfP2Admin(){return f().admin;}
    export async function evaluateWithModel(_target, opts){
      f().calls.provider++;
      if(f().providerBusy) throw new EvaluatorBusy('fixture busy');
      return {input:{...f().mark, ...(opts.mode==='photo'?{transcription:f().answer}:{})}, inputTokens:1,outputTokens:2};
    }
    export async function modelAnswerWithModel(){return null;}
  `,
  '@/lib/supabase/server': `export async function createClient(){return globalThis.dpCapfFixture.history;}`,
};
register('data:text/javascript,'+encodeURIComponent(`
const src=${JSON.stringify(src)}, stubs=${JSON.stringify(stubs)};
export async function resolve(specifier, context, next) {
  if (Object.hasOwn(stubs,specifier)) return {url:'data:text/javascript,'+encodeURIComponent(stubs[specifier]),shortCircuit:true};
  if (specifier.startsWith('@/')) return next(new URL(specifier.slice(2)+'.ts',src).href,context);
  if (specifier==='next/server') return next('next/server.js',context);
  try { return await next(specifier,context); }
  catch(e) { if(specifier.startsWith('.')&&!/\\.[cm]?[jt]s$/.test(specifier)) return next(specifier+'.ts',context);throw e; }
}
`));

const {ESSAY_RUBRIC}=await import('../lib/capf-p2-evaluator.ts');
const {POST}=await import('../app/api/capf-paper2/evaluate/route.ts');
const {GET}=await import('../app/api/capf-paper2/evaluations/route.ts');
const owner='11111111-1111-4111-8111-111111111111', other='22222222-2222-4222-8222-222222222222';
const env={ VERCEL_ENV:'production', CAPF_P2_ROLLOUT:'canary', CAPF_P2_CANARY_USER_ID:owner,
  NEXT_PUBLIC_SUPABASE_URL:'https://prod.invalid', CAPF_P2_PRODUCTION_URL:'https://prod.invalid',
  CAPF_P2_STAGING_URL:'https://stage.invalid', SUPABASE_SERVICE_ROLE_KEY:'stub', GEMINI_API_KEY:'stub' };
const answer='Public institutions can improve coordination accountability and transparency. '.repeat(35);
const req=(override={})=>new Request('https://example.invalid/api/capf-paper2/evaluate',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({adult:true,anonymousSubmission:true,requestId:crypto.randomUUID(),year:2024,question:1,part:'c',mode:'typed',answer,...override})
});

function setup(t, changes={}) {
  for (const [k,v] of Object.entries({...env,...changes})) {
    const prior=process.env[k];process.env[k]=v;
    t.after(()=>{if(prior===undefined) delete process.env[k];else process.env[k]=prior;});
  }
  const f={user:{id:owner},answer,balance:30,debited:0,calls:{auth:0,provider:0,reserve:0,history:0},rows:[],
    mark:{criteria:ESSAY_RUBRIC.map(c=>({id:c.id,score:c.l3,comment:'fixture'})),answer_language:'en'},
  };
  f.admin={
    async rpc(name,args){
      if(name==='capf_p2_price_quote')return {data:{cost:10,balance:f.balance,available:true}};
      assert.equal(args.p_user,owner);
      if(name==='capf_p2_complete_paid_evaluation'){
        const row=f.rows.find(r=>r.id===args.p_id);
        if(f.balance<10){row.status='FAILED';return {data:{status:'insufficient'}};}
        if(row.status!=='COMPLETED'){f.balance-=10;f.debited+=10;Object.assign(row,{status:'COMPLETED',result:args.p_result,answer_text:args.p_answer});}
        return {data:{status:'completed',evaluation:row.result}};
      }
      assert.equal(name,'capf_p2_reserve_paid_evaluation');f.calls.reserve++;
      const existing=f.rows.find(r=>r.request===args.p_request);
      if(existing)return {data:{status:existing.status.toLowerCase(),id:existing.id,evaluation:existing.result}};
      if(f.atLimit)return {error:{message:'CAPF_P2_DAILY_LIMIT'}};
      if(f.balance<10)return {data:{status:'insufficient'}};
      const id='entry-'+f.calls.reserve;
      f.rows.push({id,request:args.p_request,status:'PENDING',user_id:args.p_user,input_mode:args.p_mode,created_at:new Date().toISOString()});
      return {data:{status:'reserved',id}};
    },
    from(table){
      assert.equal(table,'capf_p2_evaluations');
      return {update(values){
        const filters={};
        return {eq(k,v){
          filters[k]=v;
          if(k!=='status') return this;
          const row=f.rows.find(r=>Object.entries(filters).every(([key,value])=>r[key]===value));
          if(row)Object.assign(row,values);return Promise.resolve({});
        }};
      }};
    }
  };
  f.history={from(table){
    assert.equal(table,'capf_p2_evaluations');f.calls.history++;
    return {select(){return {eq(key,user){
      assert.equal(key,'user_id');return {order(){return {async limit(){
        return {data:f.rows.filter(row=>row.user_id===user)};
      }};}};
    }};}};
  }};
  globalThis.dpCapfFixture=f;
  t.after(()=>delete globalThis.dpCapfFixture);
  return f;
}

test('off release ignores typed and history requests before auth and providers', async t=>{
  const f=setup(t,{CAPF_P2_ROLLOUT:'off'});
  assert.equal((await POST(req())).status,404);
  assert.equal((await GET()).status,404);
  assert.deepEqual(f.calls,{auth:0,provider:0,reserve:0,history:0});
});
test('signed-out, other-account and unsupported-age cases make no provider call', async t=>{
  const f=setup(t);
  f.user=null;
  assert.equal((await POST(req())).status,401);
  f.user={id:other};
  assert.equal((await GET()).status,404);
  assert.equal((await POST(req())).status,404);
  f.user={id:owner};
  assert.equal((await POST(req({adult:false}))).status,400);
  assert.equal(f.calls.reserve,0);
  assert.equal(f.calls.provider,0);
});
test('privacy confirmation is required for every submission, and obvious identifying fields are rejected before any provider or reservation', async t=>{
  const f=setup(t);
  for (const override of [{anonymousSubmission:undefined},{anonymousSubmission:false},{mode:'photo',images:[{mediaType:'image/jpeg',data:'/9j/'+ 'A'.repeat(200)}],anonymousSubmission:false}]) {
    const res=await POST(req(override));
    assert.equal(res.status,400);
    assert.equal((await res.json()).code,'ANONYMITY_CONFIRM');
  }
  for(const privateAnswer of [answer+'\nName: Sample Candidate',answer+'\nEmail: sample@example.invalid']){
    const res=await POST(req({answer:privateAnswer}));
    assert.equal(res.status,422);
    assert.equal((await res.json()).code,'ANONYMITY_REQUIRED');
  }
  assert.equal(f.calls.reserve,0);
  assert.equal(f.calls.provider,0);
});
test('public rollout history separates two signed-in learners', async t=>{
  const f=setup(t,{CAPF_P2_ROLLOUT:'public',CAPF_P2_BUDGET_VERIFIED:'1',CAPF_P2_PRIVACY_VERIFIED:'1'});
  f.rows.push({id:'owner-only',user_id:owner,status:'COMPLETED',created_at:new Date().toISOString()},
    {id:'other-only',user_id:other,status:'COMPLETED',created_at:new Date().toISOString()});
  assert.deepEqual((await (await GET()).json()).evaluations.map(r=>r.id),['owner-only']);
  f.user={id:other};
  assert.deepEqual((await (await GET()).json()).evaluations.map(r=>r.id),['other-only']);
});
test('typed and photo submissions persist results; signed-in history uses own rows' , async t=>{
  const f=setup(t);
  const typed=await POST(req());
  assert.equal(typed.status,200);
  assert.ok((await typed.json()).evaluation.wordCount>200);
  // Standard minimal JPEG header fixture; no actual user photo.
  const photo=await POST(req({mode:'photo',images:[{mediaType:'image/jpeg',data:'/9j/'+ 'A'.repeat(200)}]}));
  assert.equal(photo.status,200);
  assert.ok((await photo.json()).evaluation.transcription);
  f.rows.push({id:'other-entry',status:'COMPLETED',user_id:other,created_at:new Date().toISOString()});
  const h=await GET();assert.equal(h.status,200);
  assert.deepEqual((await h.json()).evaluations.map(r=>r.id),['entry-1','entry-2']);
});
test('quota rejection skips grading; provider busy releases the attempt', async t=>{
  const f=setup(t);
  f.atLimit=true;
  assert.equal((await POST(req())).status,429);
  assert.equal(f.calls.provider,0);
  f.atLimit=false;f.providerBusy=true;
  const out=await POST(req());
  assert.equal(out.status,503);
  assert.equal((await out.json()).code,'BUSY');
  assert.equal(f.rows[0].status,'FAILED');
  assert.equal((await (await GET()).json()).remaining,3);
});

test('own question: typed answer is marked like Q1 and saved with the question; bad input never reaches the provider', async t=>{
  const f=setup(t);
  const own={custom:{kind:'essay',topic:'Governance',question:'Public institutions and accountability in India'}};
  const bad=await POST(req({custom:{kind:'essay',topic:'',question:'hi'}}));
  assert.equal(bad.status,400);
  assert.equal((await bad.json()).code,'CUSTOM_QUESTION');
  const named=await POST(req({custom:{...own.custom,question:'Write about me. Email: sample@example.invalid'}}));
  assert.equal(named.status,422);
  assert.equal(f.calls.reserve,0);
  assert.equal(f.calls.provider,0);
  const ok=await POST(req(own));
  assert.equal(ok.status,200);
  const body=await ok.json();
  assert.deepEqual(body.evaluation.custom,{kind:'essay',topic:'Governance',question:'Public institutions and accountability in India'});
  assert.equal(f.rows[0].status,'COMPLETED');
  assert.deepEqual(f.rows[0].result.custom,body.evaluation.custom);
});


test('price is charged only on completion; a replay retrieves the result without a second debit', async t=>{
  const f=setup(t);
  const requestId=crypto.randomUUID();
  const first=await POST(req({requestId}));assert.equal(first.status,200);
  assert.equal(f.debited,10);
  const second=await POST(req({requestId}));assert.equal(second.status,200);
  assert.equal(f.debited,10);assert.equal(f.calls.provider,1);
  f.balance=0;
  const denied=await POST(req());assert.equal(denied.status,402);assert.equal(f.calls.provider,1);
});
test('provider failure and custom photo validation do not charge coins',async t=>{
  const f=setup(t);f.providerBusy=true;
  assert.equal((await POST(req())).status,503);assert.equal(f.debited,0);
  f.providerBusy=false;
  const photo=await POST(req({custom:{kind:'essay',topic:'Governance',question:'Public institutions and accountability in India'},mode:'photo',images:[{mediaType:'image/jpeg',data:'/9j/'+'A'.repeat(200)}]}));
  assert.equal(photo.status,200);assert.equal(f.debited,10);
  assert.equal((await photo.json()).evaluation.custom.kind,'essay');
});
