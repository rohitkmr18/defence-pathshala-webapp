import { createServer } from 'node:http';
import { createHmac, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PGlite } from '../../frontend/node_modules/@electric-sql/pglite/dist/index.js';
export const USERS=['00000000-0000-4000-8000-000000000301','00000000-0000-4000-8000-000000000302'];
export const MOCK='00000000-0000-4000-8000-000000000401';
export const OTHER='00000000-0000-4000-8000-000000000402';
const checkoutSecret='dp_wallet_fixture_checkout',webhookSecret='dp_wallet_fixture_webhook';
const apiBasic='Basic '+Buffer.from('rzp_test_dp_fixture:'+checkoutSecret).toString('base64');
const signed=(secret,x)=>createHmac('sha256',secret).update(x).digest('hex');
export function userToken(user){return [Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url'),Buffer.from(JSON.stringify({sub:user,exp:4102444800,role:'authenticated',aud:'authenticated'})).toString('base64url'),'synthetic'].join('.');}
export function authCookie(user){
  const auth={access_token:userToken(user),refresh_token:'synthetic',expires_at:4102444800,expires_in:3600,token_type:'bearer',user:{id:user,user_metadata:{full_name:'Synthetic learner'}}};
  return 'sb-127-auth-token=base64-'+Buffer.from(JSON.stringify(auth)).toString('base64url');
}
const rpc = {
 dp_wallet_review_snapshot:['p_user'], dp_wallet_claim_signup:['p_user'],
 dp_wallet_mock_access:['p_user','p_test','p_buy'],dp_wallet_register_order:['p_user','p_plan','p_order','p_amount'],
 dp_wallet_owns_order:['p_user','p_order'],dp_wallet_credit_captured:['p_order','p_payment','p_amount','p_currency'],
};
const mockData={id:MOCK,code:'CDS-GK-MOCK-01',title:'Synthetic CDS GK Mock',status:'PUBLISHED',release_version:1,paper_id:'cds-gk'};
export async function startNextFixture(port=0) {
  if(process.env.VERCEL || process.env.NODE_ENV==='production')throw Error('Local use only');
  const db=new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
  create table auth.users(id uuid primary key);
  create table public.profiles(id uuid primary key references auth.users, onboarding_completed boolean,role text);
  create table public.mock_tests(id uuid primary key,status text,code text,title text,paper_id text,release_version integer);
  create table public.mock_sessions(id uuid primary key default gen_random_uuid(),user_id uuid,test_id uuid,test_release_version integer,
    started_at timestamptz not null default now(),status text default 'IN_PROGRESS');
  create unique index on public.mock_sessions(user_id,test_id) where status='IN_PROGRESS';`);
  for(const user of USERS){await db.query('insert into auth.users values($1)',[user]);await db.query("insert into public.profiles values($1,true,'student')",[user]);}
  await db.query("insert into public.mock_tests values($1,'PUBLISHED','CDS-GK-MOCK-01','Synthetic CDS GK Mock','cds-gk',1),($2,'PUBLISHED','CDS-GK-FREE','Synthetic free mock','cds-gk',1)",[MOCK,OTHER]);
  await db.exec(await readFile(new URL('../../supabase/pending/monetisation/wallet-mvp.sql',import.meta.url),'utf8'));
  await db.exec("update dp_wallet.settings set enabled=true; update dp_wallet.recharge_plans set enabled=true;");
  await db.query("insert into dp_wallet.mock_products values($1,40,now()-interval '1 day')",[MOCK]);
  await db.query("insert into public.mock_sessions(user_id,test_id,test_release_version,started_at,status) values($1,$2,1,now()-interval '2 days','SUBMITTED')",[USERS[1],MOCK]);
  const provider=new Map();let gatewayReads=0;

  const server=createServer(async(req,res)=>{
    const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));};
    try {
      const url=new URL(req.url,'http://127.0.0.1');
      const chunks=[];for await(const c of req) chunks.push(c);
      const body=chunks.length?JSON.parse(Buffer.concat(chunks).toString()):{};
      if(url.pathname.startsWith('/v1/')){
        if(req.headers.authorization!==apiBasic)return send(401,{error:'Fixture key only'});
        if(url.pathname==='/v1/orders'&&req.method==='POST'){
          if(body.currency!=='INR'||!Number.isInteger(body.amount)||!body.receipt)return send(400,{error:'Invalid order'});
          const id='order_'+randomBytes(10).toString('hex');
          const order={id,amount:body.amount,currency:body.currency,receipt:body.receipt};
          provider.set(id,{...order,payment:null});return send(200,order);
        }
        if(url.pathname.startsWith('/v1/payments/')){
          gatewayReads++;
          const found=[...provider.values()].find(x=>x.payment?.id===url.pathname.split('/').at(-1));
          return found?send(200,found.payment):send(404,{});
        }
      }
      if(url.pathname==='/auth/v1/user'){
        const user=USERS.find(id=>req.headers.authorization==='Bearer '+userToken(id));
        return user?send(200,{id:user,aud:'authenticated',role:'authenticated',email:'wallet-fixture@example.invalid',app_metadata:{},user_metadata:{full_name:'Synthetic Learner'}}):send(401,{msg:'Synthetic identity required'});
      }
      if(url.pathname.startsWith('/rest/v1/rpc/')){
        if(req.headers.authorization!=='Bearer synthetic-wallet-service')return send(403,{code:'42501',message:'Service role required'});
        const name=url.pathname.split('/').at(-1);
        if(!Object.hasOwn(rpc,name))return send(404,{});
        const args=rpc[name].map(k=>body[k]); if(args.some(a=>a===undefined))return send(400,{message:'Missing fixture argument'});
        const {rows}=await db.query('select public.'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args);
        return send(200,rows[0].value);
      }
      const table=url.pathname.split('/').at(-1);
      let result=[];
      if(table==='profiles')result=USERS.map(id=>({id,full_name:'Synthetic Learner',onboarding_completed:true,target_year:2030,role:'student'}));
      if(table==='user_exam_preferences')result=USERS.map(id=>({user_id:id,exam:'CDS'}));
      if(table==='mock_tests')result=[mockData,{...mockData,id:OTHER,code:'CDS-GK-FREE'}];
      if(table==='mock_sessions'){
        if(req.method==='POST'){
          const {rows}=await db.query('insert into public.mock_sessions(user_id,test_id,test_release_version) values($1,$2,$3) returning *',[body.user_id,body.test_id,body.test_release_version]);result=rows;
        }else result=(await db.query('select * from public.mock_sessions')).rows;
      }
      for(const [k,v] of url.searchParams){if(v.startsWith('eq.'))result=result.filter(x=>String(x[k])===v.slice(3));if(v.startsWith('in.'))result=result.filter(x=>v.slice(4,-1).replaceAll('"','').split(',').includes(String(x[k])));}
      if(url.searchParams.has('limit'))result=result.slice(0,Number(url.searchParams.get('limit')));
      return send(200,req.headers.accept?.includes('vnd.pgrst.object')?result[0]??null:result);
    } catch(e){ console.error('Wallet fixture:',e.message);return send(e.code==='23505'?409:500,{code:e.code??'fixture_error',message:'Fixture query failed'});}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
  return {
    url:'http://127.0.0.1:'+server.address().port,
    get reads(){return gatewayReads;},
    capture(order,opts={}){
      let o=provider.get(order);if(!o)throw Error('Unknown fixture order');
      const payment={id:'pay_'+order.slice(6),order_id:order,currency:'INR',amount:o.amount,amount_refunded:0,captured:true,status:'captured',...opts};
      o.payment=payment;
      const raw=JSON.stringify({event:payment.status==='failed'?'payment.failed':'payment.captured',payload:{payment:{entity:payment}}});
      return {raw,webhookSignature:signed(webhookSecret,raw),callbackSignature:signed(checkoutSecret,order+'|'+payment.id),payment:payment.id,order};
    },
    close:async()=>{await new Promise(r=>server.close(r));await db.close();},
  };
}
