import { createServer } from 'node:http';
import { createHmac, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PGlite } from '../../frontend/node_modules/@electric-sql/pglite/dist/index.js';
import { readCapturedWebhook, verifyCheckout } from './razorpay-fixture.mjs';

export async function startReview(port=0) {
  if (process.env.VERCEL || process.env.NODE_ENV==='production') throw Error('This fixture must never run in production.');
  const db=new PGlite();
  const user='00000000-0000-0000-0000-000000000101', test='00000000-0000-0000-0000-000000000102', other='00000000-0000-0000-0000-000000000103';
  const secret=randomBytes(32).toString('hex'), sign=(x)=>createHmac('sha256',secret).update(x).digest('hex');
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users(id uuid primary key);
    create table public.profiles(id uuid primary key references auth.users, onboarding_completed boolean,role text);
    create table public.mock_tests(id uuid primary key,status text);
    create table public.mock_sessions(user_id uuid,test_id uuid,started_at timestamptz);
    insert into auth.users values ('${user}'); insert into public.profiles values ('${user}',true,'student');
    insert into public.mock_tests values ('${test}','PUBLISHED'),('${other}','PUBLISHED');`);
    await db.exec(await readFile(new URL('../../supabase/pending/monetisation/wallet-mvp.sql',import.meta.url),'utf8'));
    await db.exec("update dp_wallet.settings set enabled=true; update dp_wallet.recharge_plans set enabled=true;");
    await db.query("insert into dp_wallet.mock_products values($1,45,now()-interval '1 day'),($2,45,now()-interval '1 day');",[test,other]);
    await db.query("insert into public.mock_sessions values($1,$2,now()-interval '2 days');",[user,other]);
  } catch(e) { await db.close(); throw e; }

  const scalar=async(sql,args=[])=>Object.values((await db.query(sql,args)).rows[0])[0];
  const orders=new Map();
  const page=await readFile(new URL('./review.html',import.meta.url),'utf8');
  const send=(res,status,body,type='application/json')=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(type==='application/json'?JSON.stringify(body):body);};
  let expectedHost;
  const server=createServer(async(req,res)=>{
    const json=(status,body)=>send(res,status,body);
    if(req.headers.host!==expectedHost) return json(403,{error:'Local review only'});
    if(req.method==='POST'&&req.headers.origin!=='http://'+expectedHost) return json(403,{error:'Local origin required'});
    try{
      if(req.method==='GET'&&req.url==='/')return send(res,200,page,'text/html; charset=utf-8');
      if(req.method==='GET'&&req.url==='/state'){
        const balance=(await db.query('select purchased,promotional from dp_wallet.wallets where user_id=$1',[user])).rows[0]??{purchased:0,promotional:0};
        const ledger=(await db.query('select kind,purchased,promotional from dp_wallet.ledger where user_id=$1 order by id desc',[user])).rows;
        const plans=(await db.query('select code,amount_paise,purchased,promotional from dp_wallet.recharge_plans where enabled order by amount_paise')).rows;
        return json(200,{balance,ledger,plans,mock:await scalar('select public.dp_wallet_mock_access($1,$2,false)',[user,test]),prior:await scalar('select public.dp_wallet_mock_access($1,$2,false)',[user,other])});
      }
      if(req.method!=='POST') return json(404,{error:'Not found'});
      let raw=''; for await(const chunk of req){raw+=chunk;if(raw.length>4096) return json(413,{error:'Request too large'});}
      let p;try{p=JSON.parse(raw||'{}');}catch{return json(400,{error:'Invalid request'});}
      if(!p || typeof p!=='object' || Array.isArray(p))return json(400,{error:'Invalid request'});
      if(req.url==='/claim')return json(200,{result:await scalar('select public.dp_wallet_claim_signup($1)',[user])?'Welcome bonus credited':'Bonus already claimed'});
      if(req.url==='/unlock')return json(200,{result:await scalar('select public.dp_wallet_mock_access($1,$2,true)',[user,test])});
      if(req.url==='/order'){
        if(typeof p.plan!=='string')return json(400,{error:'Missing plan'});
        const plan=(await db.query('select amount_paise from dp_wallet.recharge_plans where code=$1 and enabled',[p.plan])).rows[0];
        if(!plan)return json(400,{error:'Unknown plan'});
        const suffix=randomBytes(12).toString('hex'),order='order_'+suffix;
        if(!await scalar('select public.dp_wallet_register_order($1,$2,$3,$4)',[user,p.plan,order,plan.amount_paise]))throw Error('Order not registered');
        orders.set(order,{id:'pay_'+suffix,order_id:order,amount:plan.amount_paise,currency:'INR',amount_refunded:0});
        return json(200,{order});
      }
      if(req.url==='/simulate'){
        const snapshot=orders.get(p.order);
        if(!snapshot||!['failed','callback','webhook','bad_signature'].includes(p.mode))return json(400,{error:'Invalid fixture action'});
        const ok=p.mode!=='failed';const payment={...snapshot,captured:ok,status:ok?'captured':'failed'};
        const body=Buffer.from(JSON.stringify({event:ok?'payment.captured':'payment.failed',payload:{payment:{entity:payment}}}));
        const evidence=p.mode==='callback'?await verifyCheckout({secret,expectedOrder:p.order,paymentId:payment.id,signature:sign(p.order+'|'+payment.id),readPayment:async()=>payment})
          :readCapturedWebhook(secret,body,p.mode==='bad_signature'?'f'.repeat(64):sign(body));
        if(!evidence)return json(200,{result:'No wallet credit'});
        return json(200,{result:await scalar('select public.dp_wallet_credit_captured($1,$2,$3,$4)',[evidence.order,evidence.payment,evidence.amount,evidence.currency])});
      }
      return json(404,{error:'Not found'});
    }catch(e){console.error(e.message);return json(500,{error:'Local review request failed'});}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
  expectedHost='127.0.0.1:'+server.address().port;
  return {url:'http://'+expectedHost,close:async()=>{ await new Promise(r=>server.close(r));await db.close(); }};
}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1]){
  const run=await startReview(Number(process.env.DP_WALLET_REVIEW_PORT)||4580);
  console.log('Synthetic-only monetisation review: '+run.url);
  process.once('SIGINT',async()=>{await run.close();process.exit(0);});
}
