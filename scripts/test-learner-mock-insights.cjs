const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { PGlite } = require("../frontend/node_modules/@electric-sql/pglite");
const createLoader = require("./test-support/load-ts.cjs");

const owner = "00000000-0000-4000-8000-000000000001";
const other = "00000000-0000-4000-8000-000000000002";
const U = (n) => `00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const read = p => readFileSync(p,"utf8");
const loader = createLoader();
const { projectPremiumMockInsights, attachPremiumMockInsights } = loader("frontend/src/lib/mock/learner-insights.ts");
const { deriveLearnerIntelligence } = loader("frontend/src/lib/learner-intelligence.ts");
const migration = read("supabase/pending/sectionals/learner-mock-insights.sql");

test("Postgres: account-scoped finalized results, retake resolution, skips, and exact archived ownership", async () => {
  const db = new PGlite();
  const exec = (path) => db.exec(read(path));
  const readOne = async (sql,data=[]) => (await db.query(sql,data)).rows[0]?.x;
  const results = (user,preview=null,mistakes=true) => readOne("select dp_learner_mock_insights($1,$2,$3) x",[user,preview,mistakes]);
  try {
    await exec("scripts/test-support/onboarding-schema.sql");
    await exec("supabase/migrations/20261119185324_mock_engine_foundation.sql");
    await exec("supabase/migrations/20261104083332_afcat_p12_isolated_foundation.sql");
    await exec("supabase/migrations/20261104084122_afcat_p12_scoring_and_deadline.sql");
    await db.exec("create table public.profiles(id uuid primary key, role text, onboarding_completed boolean);");
    await exec("supabase/pending/monetisation/wallet.sql");
    for (const name of ["held-inventory","paid-start","learner-services","player-runs"])
      await exec(`supabase/pending/sectionals/${name}.sql`);
    await db.exec(migration);
    await db.exec(migration);
    await db.query("insert into auth.users(id) values($1),($2)",[owner,other]);

    // Use fixture-only seed writes; constraints still hold. The production read owns no write paths.
    await db.exec(`alter table public.mock_sessions disable trigger mock_session_gate;
      alter table public.mock_responses disable trigger mock_response_gate;
      alter table public.afcat_sessions disable trigger afcat_session_gate;
      alter table public.afcat_responses disable trigger afcat_response_gate;`);
    await db.query(`insert into mock_tests(id,code,paper_id,title,duration_seconds,expected_questions,correct_points,wrong_points,points_divisor,max_marks,blueprint)
      values($1,'fixture','cds-gk','CDS GK fixture',7200,1,1,0,1,1,'{}')`,[U(11)]);
    await db.query(`insert into mock_questions(id,external_id,paper_id,subject,topic,q_pattern,stem,options,correct_option,explanation,difficulty,derivation_type,fingerprint_sha256,editorial_status)
      values($1,'generic-item','cds-gk','Geography','Rivers','SB','{"text":"Generic item"}','["One","Two","Three","Four"]','A','{"text":"Generic reason"}','MODERATE','ORIGINAL',repeat('a',64),'APPROVED')`,[U(12)]);
    await db.query("insert into mock_test_items values($1,$2,1,1)",[U(11),U(12)]);
    await db.query(`insert into afcat_tests(id,code,kind,title,duration_seconds,expected_questions,max_marks) values
      ($1,'fixture-afcat','FULL_MOCK','AFCAT fixture',7200,100,300)`,[U(21)]);
    // The same synthetic UUID deliberately appears in the two independent question engines.
    await db.query(`insert into afcat_questions(id,external_id,pool_type,section,topic,stem,options,correct_option,explanation,difficulty,source_kind,fingerprint_sha256,editorial_status) values
      ($1,'afcat-item','FULL_MOCK','ENGLISH','Usage','{"text":"AFCAT item"}','["One","Two","Three","Four"]','C','{"text":"AFCAT reason"}','MODERATE','ORIGINAL',repeat('b',64),'APPROVED')`,[U(12)]);
    await db.query("insert into afcat_test_items values($1,$2,1,1)",[U(21),U(12)]);
    async function full(engine,id,user,q,choice,final,correct,day) {
      const table = engine === "afcat" ? "afcat" : "mock";
      await db.query(`insert into ${table}_sessions(id,user_id,test_id,test_release_version,status) values($1,$2,$3,1,$4)`,[id,user,q,final?"SUBMITTED":"IN_PROGRESS"]);
      await db.query(`insert into ${table}_responses(session_id,user_id,question_id,selected_option) values($1,$2,$3,$4)`,[id,user,U(12),choice]);
      if (final) await db.query(`insert into ${table}_session_results(session_id,user_id,correct_count,incorrect_count,unanswered_count,score,max_marks,completed_at) values($1,$2,$3,$4,$5,$8,$6,$7)`,
        [id,user,Number(!!correct),Number(!!choice&&!correct),Number(!choice),engine==="afcat"?300:1,day,correct?3:choice?-1:0]);
    }
    await full("generic",U(13),owner,U(11),"B",true,false,"2026-11-01");
    await full("generic",U(14),owner,U(11),null,true,false,"2026-11-02");
    await full("generic",U(15),owner,U(11),"A",false,true);
    await full("afcat",U(22),owner,U(21),"A",true,false,"2026-11-03");
    await full("afcat",U(23),other,U(21),"C",true,true,"2026-11-04");

    const prod = "dp-sec-prod-fixture";
    await db.query("insert into dp_sectional.release values($1,repeat('a',64),'active',now()),('qa-preview-fixture',repeat('b',64),'active',now())",[prod]);
    for (const [release,exam,id,user] of [[prod,"CDS",U(31),owner],[prod,"AFCAT",U(41),other],["qa-preview-fixture","AFCAT",U(51),owner]]) {
      const setId="set-"+id.slice(-2);
      await db.query("insert into dp_sectional.fixed_set values($1,$2,'History','History','mixed',array[$3],1,repeat('a',64))",[release,setId,exam]);
      await db.query(`insert into dp_sectional.owned_attempt(id,user_id,request_id,release_id,exam,subject,topic,kind,question_count,charged_coins,set_ids)
        values($1,$2,$1,$3,$4,'History','History','mixed',25,10,array[$5])`,[id,user,release,exam,setId]);
      const question="sectional-"+setId;
      await db.query(`insert into dp_sectional.set_question values($1,$2,1,$3,'{"stem":"Sectional item","answer":"A","subtopic":"Ancient period","options":{"A":"Correct"},"explanation":"Sectional reason"}')`,[release,setId,question]);
      await db.query("insert into dp_sectional.seen_question values($1,$2,$3,1)",[user,question,id]);
      const run = await readOne("select id x from dp_sectional.attempt_run where attempt_id=$1",[id]);
      await db.query("insert into dp_sectional.run_answer(run_id,position,choice) values($1,1,'B')",[run]);
      await db.query("update dp_sectional.attempt_run set submitted_at='2026-11-05' where id=$1",[run]);
    }
    const oldRun = await readOne("select id x from dp_sectional.attempt_run where attempt_id=$1",[U(31)]);
    await db.query(`insert into dp_sectional.attempt_run(id,attempt_id,user_id,run_no,deadline_at,submitted_at,correct_points,wrong_points,points_divisor)
       values($1,$2,$3,2,now()+interval '1 hour','2026-11-06',15,5,18),($4,$2,$3,3,now()+interval '1 hour',null,15,5,18)`,
      [U(32),U(31),owner,U(33)]);
    await db.query("insert into dp_sectional.run_answer(run_id,position,choice) values($1,1,'A')",[U(33)]);

    const initial = await results(owner);
    assert.equal(initial.unresolved,3,"skips and in-progress answers do not clear a prior mistake");
    assert.equal(initial.recent.length,3);
    const client = projectPremiumMockInsights(initial);
    assert.equal(new Set(client.mistakes.recent.map(m=>m.questionId)).size,3,"cross-engine UUID does not collide");
    assert.equal(client.premiumMocks.full.submittedCount,3);
    assert.equal(client.premiumMocks.sectional.submittedCount,2);
    assert.equal(client.premiumMocks.sectional.latest.accuracy,null);
    assert.equal(client.premiumMocks.afcat.full.submittedCount,1);
    assert.equal(client.premiumMocks.afcat.sectional.submittedCount,0);
    assert.equal(client.mistakes.recent[0].understandHref,`/mock-tests/sectional/${U(31)}?review=${oldRun}`);
    assert.equal(client.mistakes.recent[0].practiceHref,null);
    const archived = (u,a,r) => readOne("select dp_sectional_archived_result($1,$2,$3) x",[u,a,r]);
    assert.equal((await archived(owner,U(31),oldRun)).review[0].correct,"A");
    assert.equal(await archived(owner,U(31),U(33)),null,"an open run has no result");
    assert.equal(await archived(other,U(31),oldRun),null,"another learner cannot read this result");
    assert.equal(await archived(owner,U(41),oldRun),null,"mismatched attempt and run");
    assert.equal((await results(other)).unresolved,1);
    assert.equal((await results(owner,"qa-preview-fixture")).unresolved,4);
    assert.equal((await results(owner,null,false)).recent.length,0);

    await db.query("update dp_sectional.attempt_run set submitted_at='2026-11-07' where id=$1",[U(33)]);
    await db.query("update mock_sessions set status='SUBMITTED' where id=$1",[U(15)]);
    await db.query("insert into mock_session_results(session_id,user_id,correct_count,incorrect_count,unanswered_count,score,max_marks,completed_at) values($1,$2,1,0,0,1,1,'2026-11-07')",[U(15),owner]);
    assert.equal((await results(owner)).unresolved,1,"latest submitted right answer clears generic and sectional only");
    await db.exec("set role authenticated;");
    await assert.rejects(results(owner),/permission denied/i);
    await assert.rejects(archived(owner,U(31),oldRun),/permission denied/i);
    await db.exec("reset role; set role anon;");
    await assert.rejects(results(owner),/permission denied/i);
    await db.exec("reset role; set role service_role;");
    assert.equal((await results(owner)).unresolved,1);
  } finally { await db.close(); }
});

test("Vault route view model preserves PYQ-only practice and keeps premium metrics separate", () => {
  const date = "2026-11-15T00:00:00.000Z";
  const base = deriveLearnerIntelligence({
    targetExams:["CDS"], sessions:[],
    attempts:[{id:"pyq-attempt",question_id:"pyq-1",selected_option:"B",is_correct:false,time_taken:5,attempted_at:date}],
    corpus:[{id:"pyq-1",exam:"CDS",question:"Sample PYQ",final_opt:"A",subject:"History",topic:"Period"}],
  });
  const added = projectPremiumMockInsights({
    unresolved:1,rollups:[],
    recent:[{engine:"generic",source:"full",question_id:U(70),stem:"Mock prompt",explanation:"Worked explanation",exam:"CDS",subject:"History",topic:"Period",selected:"B",correct:"A",completed_at:date,run_id:U(91),paper_id:"cds-gk"}],
    groups:[{engine:"generic",source:"full",exam:"CDS",subject:"History",topic:"Period",count:1,run_id:U(91),paper_id:"cds-gk"}],
  });
  const combined = attachPremiumMockInsights(base,added);
  assert.equal(combined.mistakes.unresolved,2);
  assert.equal(combined.mistakes.groups.length,2);
  assert.equal(combined.mistakes.recent.find(m=>m.source==="full").understandHref,`/mock/cds-gk/${U(91)}`);
  assert.equal(combined.mistakes.practiceHref,base.mistakes.practiceHref);
  assert.match(combined.mistakes.practiceHref,/pyq-1/);
  assert.doesNotMatch(combined.mistakes.practiceHref,/generic|0000/);
  assert.equal(combined.overview,base.overview);
  assert.equal(combined.performanceCoach,base.performanceCoach);
});

test("Sectional archive entry requires an allowed signed-in owner and never serves mixed query modes", async () => {
  const calls = [];
  let viewer = null;
  const load = createLoader({
    "next/server": { NextResponse: { json: (body,init) => ({body,status:init.status,headers:init.headers}) } },
    "@/lib/mock/sectional-runtime": {
      sectionalRuntime: () => ({release:"dp-sec-prod-fixture",attemptUI:true}),
      sectionalAttemptsAllowed: id => [owner,other].includes(id),
    },
    "@/lib/wallet/server": {
      walletUser: async () => viewer,
      walletRPC: async (name,args) => {
        calls.push({name,args});
        return args.p_user===owner ? {runId:args.p_run,review:[{correct:"A"}]} : null;
      },
    },
  });
  const { GET } = load("frontend/src/app/api/sectionals/route.ts");
  const req = extra => new Request(`https://fixture.invalid/api/sectionals?attempt=${U(31)}&archive=${U(32)}${extra??""}`);
  assert.equal((await GET(req())).status,401);
  assert.equal(calls.length,0);
  viewer={id:other};
  assert.equal((await GET(req(`&p_user=${owner}`))).status,404);
  assert.equal(calls.at(-1).args.p_user,other);
  viewer={id:owner};
  assert.equal((await GET(req("&diagram=1"))).status,404);
  assert.equal((await GET(req(`&result=${U(32)}`))).status,404);
  const allowed = await GET(req());
  assert.equal(allowed.status,200);
  assert.equal(allowed.headers["Cache-Control"],"private, no-store");
  assert.equal(calls.at(-1).name,"dp_sectional_archived_result");
  assert.equal(calls.at(-1).args.p_attempt,U(31));
  assert.equal(calls.at(-1).args.p_run,U(32));
});
