import { createClient } from "@/lib/supabase/server";
import { afcatStagingAdmin } from "@/lib/afcat/staging-server";
import { mockAdmin } from "@/lib/mock/server";
import { isMockExpired } from "@/lib/mock/engine";
import { mockSessionHref } from "@/lib/mock/papers";
import { walletRPC } from "@/lib/wallet/server";
import type { FullProgress, HubMock } from "@/lib/mock/full-hub-model";

const fresh=():FullProgress=>({resume:null,review:null,score:null,max:null,lastAt:null,attempted:false});
export async function loadFullHubPersonal(mocks:HubMock[], showWallet:boolean) {
  const auth=await createClient();
  const {data:{user},error}=await auth.auth.getUser();
  const progress=new Map<string,FullProgress>();
  const access=new Map<string,string>();
  const purchasedAt=new Map<string,string>();
  if(error && error.name!=="AuthSessionMissingError")throw error;
  if(!user||user.is_anonymous)return {progress,access,purchasedAt,guest:true};
  const live=mocks.filter(m=>!m.draftHref);
  const lookup=new Map(live.map(m=>[m.id,m]));
  const all=(engine:"mock"|"afcat")=>live.filter(m=>(m.exam==="AFCAT"?"afcat":"mock")===engine).map(m=>m.id);
  const engineWork=async (engine:"mock"|"afcat")=>{
    const ids=all(engine); if(!ids.length)return;
    const isAfcat=engine==="afcat";
    const db=isAfcat?afcatStagingAdmin():mockAdmin();
    const {data:sessions,error}=await db.from(isAfcat?"afcat_sessions":"mock_sessions")
      .select("id,test_id,status,started_at").eq("user_id",user.id).in("test_id",ids).order("started_at",{ascending:false});
    if(error)throw error;
    const rows=sessions??[];
    const idsDone=rows.filter(s=>s.status==="SUBMITTED"||s.status==="EXPIRED").map(s=>s.id);
    const resultMap=new Map<string,{score:number;max_marks:number;completed_at:string}>();
    for(let i=0;i<idsDone.length;i+=100){
      const {data:results,error}=await db.from(isAfcat?"afcat_session_results":"mock_session_results")
        .select("session_id,score,max_marks,completed_at").eq("user_id",user.id).in("session_id",idsDone.slice(i,i+100));
      if(error)throw error;
      for(const r of results??[])resultMap.set(r.session_id,r);
    }
    for(const s of rows){
      const m=lookup.get(s.test_id); if(!m)continue;
      const p=progress.get(m.id)??fresh();
      const href=isAfcat?`/afcat/lab?session=${encodeURIComponent(s.id)}`:mockSessionHref(m.paper,s.id);
      const r=resultMap.get(s.id);
      if(!p.review&&r){p.review=href;p.score=Number(r.score);p.max=Number(r.max_marks);p.lastAt=r.completed_at;}
      if(!p.resume&&s.status==="IN_PROGRESS"&&!isMockExpired(s.started_at,m.durationSeconds))p.resume=href;
      p.attempted=true;
      progress.set(m.id,p);
    }
  };
  const paid=showWallet?Promise.all([
    walletRPC<{products?:{test_id:string;access:string}[]} | null>("dp_wallet_snapshot",{p_user:user.id}),
    walletRPC<{test_id:string;created_at:string}[]>("dp_wallet_full_purchase_history",{p_user:user.id}),
  ]).then(([w,purchases])=>{
    for(const x of w?.products??[])if(lookup.has(x.test_id))access.set(x.test_id,x.access);
    for(const p of purchases??[])if(lookup.has(p.test_id)){purchasedAt.set(p.test_id,p.created_at);access.set(p.test_id,"owned");}
  }):Promise.resolve();
  await Promise.all([engineWork("mock"),engineWork("afcat"),paid]);
  return {progress,access,purchasedAt,guest:false};
}
