import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {fileURLToPath} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
import {localWalletEnabled} from '../../frontend/src/lib/wallet/local-config.ts';
import { startNextFixture, authCookie, USERS, MOCK, OTHER } from './next-fixture.mjs';
const frontend=fileURLToPath(new URL('../../frontend/',import.meta.url));
async function freePort(){const server=createServer();server.listen(0,'127.0.0.1');await once(server,'listening');const port=server.address().port;await new Promise(r=>server.close(r));return port;}
async function launch(t,fixture,flags={}){
 const port=await freePort();const base='http://127.0.0.1:'+port;
 const env={PATH:process.env.PATH,HOME:process.env.HOME,NEXT_TELEMETRY_DISABLED:'1',NODE_ENV:'development',
  DP_WALLET_LOCAL_REVIEW:'true',DP_WALLET_APP_ORIGIN:base,DP_WALLET_CDS_GK_TEST_ID:MOCK,DP_WALLET_GATEWAY_ORIGIN:fixture.url,
  NEXT_PUBLIC_SUPABASE_URL:fixture.url,NEXT_PUBLIC_SUPABASE_ANON_KEY:'synthetic-wallet-anon',SUPABASE_SERVICE_ROLE_KEY:'synthetic-wallet-service',
  DP_WALLET_FIXTURE_KEY_ID:'rzp_test_dp_fixture',DP_WALLET_FIXTURE_KEY_SECRET:'dp_wallet_fixture_checkout',
  DP_WALLET_FIXTURE_WEBHOOK_SECRET:'dp_wallet_fixture_webhook',...flags};
 const child=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1','--port',String(port)],{cwd:frontend,env,stdio:['ignore','pipe','pipe']});
 let log='';child.stdout.on('data',x=>{log+=x;});child.stderr.on('data',x=>{log+=x;});
 let printed=false;
 t.after(async()=>{if(child.exitCode===null){child.kill('SIGTERM');await once(child,'exit');}if(!printed&&process.env.DP_WALLET_LOG)console.log(log);});
 for(let i=0;i<120;i++){
  if(child.exitCode!==null){printed=true;throw Error(log);}
  try{await fetch(base+'/api/wallet/state',{signal:AbortSignal.timeout(4000)});return base;}catch{}
  await sleep(250);
 }
 printed=true;throw Error(log);
}
test('hosting, unsafe origins, and an absent opt-in each close the preview guard', ()=>{
 const valid={NODE_ENV:'development',DP_WALLET_LOCAL_REVIEW:'true',DP_WALLET_CDS_GK_TEST_ID:MOCK,
  NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:4591',DP_WALLET_APP_ORIGIN:'http://127.0.0.1:4590'};
 assert.equal(localWalletEnabled(valid),true);
 for(const overrides of [{NODE_ENV:'production'},{VERCEL:'1'},{VERCEL_ENV:'preview'},
   {DP_WALLET_LOCAL_REVIEW:'false'},{DP_WALLET_APP_ORIGIN:'http://127.0.0.1:4590/admin'},
   {NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co'}]){
   assert.equal(localWalletEnabled({...valid,...overrides}),false);
 }
});
test('authenticated Next.js routes mediate wallet, ownership and the fake Razorpay API',{timeout:120000},async(t)=>{
 const mock=await startNextFixture();t.after(mock.close);
 const base=await launch(t,mock);
 async function call(path,{method='GET',user=USERS[0],payload,code=200,origin=base,extra={},raw}={}){
  const res=await fetch(base+path,{method,headers:{...(user?{cookie:authCookie(user)}:{}),'content-type':'application/json',origin,...extra},body:method==='POST'?(raw??JSON.stringify(payload??{})):undefined,signal:AbortSignal.timeout(18000)});
  const data=await res.text(); assert.equal(res.status,code,path+': '+data.slice(0,240));return JSON.parse(data);
 }
 const post=(action,opts)=>call('/api/wallet/'+action,{method:'POST',...opts});
 assert.equal((await call('/api/wallet/state',{user:null,code:401})).error,'Sign in required');
 await post('claim',{origin:'http://127.0.0.1:1',code:403});
 assert.equal((await call('/api/wallet/state')).access,'locked');
 assert.equal((await call('/api/wallet/state',{user:USERS[1]})).access,'grandfathered');
 await call('/api/mock/sessions',{method:'POST',payload:{testId:MOCK},code:402});
 await call('/api/mock/sessions',{method:'POST',payload:{testId:OTHER},code:201});
 await post('unlock',{code:409});
 assert.equal((await post('claim')).claimed,true);
 assert.equal((await post('claim')).claimed,false);
 const o=await post('order',{payload:{plan:'STARTER',amount:1},code:201});
 assert.equal(o.amount,9900);
 const failed=mock.capture(o.order,{captured:false,status:'failed'});
 assert.equal((await post('webhook',{user:null,raw:failed.raw,extra:{'x-razorpay-signature':failed.webhookSignature}})).result,'ignored');
 await post('verify',{payload:{order:o.order,payment:failed.payment,signature:failed.callbackSignature},code:400});
 const pay=mock.capture(o.order); const response={order:o.order,payment:pay.payment,signature:pay.callbackSignature};
 const before=mock.reads;
 await post('verify',{user:USERS[1],payload:response,code:404});
 await post('verify',{payload:{...response,signature:'f'.repeat(64)},code:400});
 assert.equal(mock.reads,before);
 await post('webhook',{user:null,raw:pay.raw+' ',extra:{'x-razorpay-signature':pay.webhookSignature},code:400});
 assert.equal((await post('verify',{payload:response})).result,'credited');
 assert.equal((await post('webhook',{user:null,raw:pay.raw,extra:{'x-razorpay-signature':pay.webhookSignature}})).result,'already_credited');
 assert.equal((await post('unlock')).result,'purchased');
 assert.equal((await post('unlock')).result,'owned');
 await call('/api/mock/sessions',{method:'POST',payload:{testId:MOCK},code:201});
 assert.equal((await call('/api/mock/sessions',{method:'POST',payload:{testId:MOCK}})).resumed,true);
 assert.deepEqual((await call('/api/wallet/state')).balance,{purchased:99,promotional:21});
 assert.deepEqual((await call('/api/wallet/state',{user:USERS[1]})).balance,{purchased:0,promotional:0});
 const rendered=await fetch(base+'/dashboard/wallet',{headers:{cookie:authCookie(USERS[0])},redirect:'manual',signal:AbortSignal.timeout(16000)});
 assert.equal(rendered.status,200);
 assert.match(await rendered.text(),/Practice Wallet/);
 if(process.env.DP_CHROMIUM_PATH){
   const {chromium}=await import('../../frontend/node_modules/playwright/index.mjs');
   const browser=await chromium.launch({executablePath:process.env.DP_CHROMIUM_PATH,args:['--no-sandbox']});
   try {
     const ctx=await browser.newContext({viewport:{width:390,height:844}});
     const cookie=authCookie(USERS[0]);const mark=cookie.indexOf('=');
     await ctx.addCookies([{name:cookie.slice(0,mark),value:cookie.slice(mark+1),url:base}]);
     const page=await ctx.newPage();await page.goto(base+'/dashboard/wallet');
     await page.getByText('Access unlocked',{exact:true}).waitFor();
     assert.match(await page.getByRole('region',{name:'Wallet balance'}).innerText(),/120/);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   } finally { await browser.close(); }
 }

});
