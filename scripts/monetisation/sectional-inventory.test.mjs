import { createRequire } from 'node:module';
const { PGlite } = createRequire(new URL('../../frontend/package.json', import.meta.url))('@electric-sql/pglite');
import assert, { equal, rejects } from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const sql = readFileSync(new URL('../../supabase/pending/sectionals/held-inventory.sql', import.meta.url), 'utf8');
const db = new PGlite();
const seal = createHash('sha256').update('test lock').digest('hex');
const good = { setId:'test-bank-01', subject:'Geography', topic:'Geography', slot:1, kind:'mixed', eligibleExams:['CDS','CAPF'],
  questions:Array.from({length:25},(_,i)=>({ question_id:'test-'+i, stem:'Example '+i, options:{A:'a',B:'b',C:'c',D:'d'}, answer:'A', exam_tags:['CDS','CAPF-AC'] })) };
try {
  await db.exec('create role anon; create role authenticated;');
  await db.exec(sql);
  const ingest = async (g, expectedSeal = seal, tamper = false) => (await db.query(
    `select dp_sectional.import_held_set('qa-sectional-test', $1, case when $3::boolean then repeat('0',64)
           else encode(sha256(convert_to($2::jsonb::text,'UTF8')),'hex') end, $2::jsonb) result`,
    [expectedSeal,JSON.stringify(g),tamper])).rows[0].result;
  await rejects(ingest(good,seal,true), /checksum mismatch/);
  await rejects(ingest({...good,questions:good.questions.slice(1)}), /25 valid/);
  await rejects(ingest({...good,eligibleExams:['NDA']}), /25 valid/);
  await rejects(ingest({...good,questions:[{...good.questions[0],options:{A:'a',B:'b',C:'c',D:[]}},...good.questions.slice(1)]}), /25 valid/);
  equal(await ingest(good), 'held');
  equal(await ingest(good), 'unchanged');
  await rejects(ingest(good,'f'.repeat(64)), /source lock changed/);
  await rejects(ingest({...good,slot:2}), /does not match/);
  await rejects(ingest({...good,setId:'test-bank-02'}), /duplicate key/);
  const { rows:[r] } = await db.query(`select state,
    (select count(*)::int from dp_sectional.set_question) item_count,
    has_schema_privilege('anon','dp_sectional','USAGE') anon_schema,
    has_table_privilege('authenticated','dp_sectional.set_question','SELECT') learner_content,
    has_function_privilege('authenticated','dp_sectional.import_held_set(text,text,text,jsonb)','EXECUTE') learner_import
    from dp_sectional.release`);
  equal(r.state,'held'); equal(r.item_count,25);
  assert(!r.anon_schema && !r.learner_content && !r.learner_import);
  await db.exec("update dp_sectional.release set state='active'");
  await rejects(ingest(good), /not held/);
  console.log('Held sectional import passed: shape, membership, checksum, exact replay, no client access, active lock');
} finally { await db.close(); }
