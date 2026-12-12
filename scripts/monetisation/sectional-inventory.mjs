import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SECTIONALS = new URL('../../supabase/pending/sectionals/', import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name, SECTIONALS), 'utf8'));
const sha = (x) => createHash('sha256').update(x, 'utf8').digest('hex');
const sqlText = (s) => "'" + String(s).replaceAll("'", "''") + "'";
const assert = (c, reason) => { if (!c) throw new Error(reason); };
const capf = (exam) => exam === 'CAPF-AC' ? 'CAPF' : exam;

export function inventoryPlan(maths, lock = read('release-source-lock.json'), mathLock = read('nda-math-membership-lock.json')) {
  assert(lock.releaseState === 'hold' && lock.schemaVersion === 1, 'Expected held version-one source lock');
  assert(Array.isArray(maths) && maths.length === mathLock.sets.length, 'Wrong number of NDA Maths sets');
  const papers = new Set();
  const all = new Set();
  const mathSets = maths.map(({ topic, number, ids }) => {
    const key = topic + ':' + number;
    const expected = mathLock.sets.find((m) => m.topic === topic && m.slot === number);
    assert(expected && !papers.has(key), 'Unknown or duplicate NDA Maths set');
    assert(Array.isArray(ids) && ids.length === 25 && ids.every((id) => typeof id === 'string' && /^DP_QF_NDA_MATH_[A-Z0-9_]+$/.test(id)), 'Invalid NDA Maths question IDs');
    assert(sha(ids.join('\n')) === expected.membership_sha256, 'NDA Maths membership differs from the reviewed order');
    papers.add(key);
    for (const id of ids) {
      assert(!all.has(id), 'Repeated NDA Maths question across sets');
      all.add(id);
    }
    return { setId: 'nda-math-' + topic.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + number, topic, slot: number, ids };
  });
  const old = new Set();
  const batches = lock.fixedBatchSources.map((x) => {
    assert(!old.has(x.batchId) && typeof x.batchId === 'string' && /^[A-Z0-9-]+$/.test(x.batchId), 'Duplicate or invalid batch source');
    assert(Number.isSafeInteger(x.version) && x.version > 0 && /^[a-f0-9]{64}$/.test(x.contentSha256), 'Invalid source version or seal');
    assert(x.questionCount === 25 && Array.isArray(x.eligibleExams) && x.eligibleExams.length > 0 && x.eligibleExams.every((e) => ['NDA','CDS','CAPF-AC','AFCAT'].includes(e)), 'Invalid eligibility');
    old.add(x.batchId);
    const mixed = /-MX$|^QF-BANKA-HIST-HF|^AFCAT-SEC-|^QF-PILOT-B[0-9]{2}-GEO$/.test(x.batchId);
    const topic = mixed ? x.subject : x.topic;
    const match = x.batchId.match(/(?:-B|PILOT-|HF)([0-9]{2})(?:-|$)/);
    const slot = Number(match?.[1] ?? 1);
    return { ...x, topic, slot, setId: x.batchId, kind: mixed ? 'mixed' : 'topic' };
  });
  return { sourceLockSha256: sha(JSON.stringify({ lock, mathLock })), batches, mathSets };
}

export function sourceSql(plan, reportOnly = false) {
  const fixed = plan.batches.map((x) => '(' + [sqlText(x.batchId),x.version,sqlText(x.contentSha256),sqlText(x.subject),sqlText(x.topic),sqlText(x.kind),x.slot,sqlText(JSON.stringify(x.eligibleExams.map(capf)))+'::jsonb'].join(',') + ')').join(',\n');
  const maths = plan.mathSets.flatMap((x) => x.ids.map((id,i) => '(' + [sqlText(x.setId),sqlText(x.topic),x.slot,i+1,sqlText(id)].join(',') + ')')).join(',\n');
  const reviewed = `b.content_sha256 = encode(sha256(convert_to(b.payload::text,'UTF8')),'hex')
    and exists(select 1 from dp_question_factory.reviews r where (r.batch_id,r.version,r.content_sha256,r.decision)=(b.batch_id,b.version,b.content_sha256,'APPROVED'))
    and exists(select 1 from dp_question_factory.reviews r where (r.batch_id,r.version,r.content_sha256,r.decision)=(b.batch_id,b.version,b.content_sha256,'VALIDATED'))`;
  return `begin read only;
with fixed(input_id,version,seal,subject,topic,kind,slot,exams) as (values ${fixed}),
math(set_id,topic,slot,position,id) as (values ${maths}),
math_verified as (
  select distinct on (m.set_id,m.position) m.set_id,m.topic,m.slot,m.position,q.content
  from math m join dp_question_factory.questions q on q.question_id=m.id
  join dp_question_factory.batch_items i on (i.question_id,i.question_version)=(q.question_id,q.question_version)
  join dp_question_factory.batches b on (b.batch_id,b.version)=(i.batch_id,i.version)
  where (b.batch_id ~ '^QF-PILOT-B[0-9]{2}-MATH(-MX)?$' or b.batch_id ~ '^QF-NDA-MATH-SEC-')
    and q.content = b.payload->'questions'->(i.position-1)
    and q.content->'exam_tags' ? 'NDA' and ${reviewed}
  order by m.set_id,m.position,q.question_version desc,b.version desc
),
envelopes as (
  select jsonb_build_object('setId',f.input_id,'subject',f.subject,'topic',f.topic,'kind',f.kind,
    'slot',f.slot,'eligibleExams',f.exams,'questions',b.payload->'questions') e
  from fixed f join dp_question_factory.batches b on (b.batch_id,b.version,b.content_sha256)=(f.input_id,f.version,f.seal)
  where ${reviewed} and (select count(*) from dp_question_factory.batch_items i
    join dp_question_factory.questions q using(question_id,question_version)
    where (i.batch_id,i.version)=(b.batch_id,b.version)
      and q.content = b.payload->'questions'->(i.position-1)) = 25
  union all
  select jsonb_build_object('setId',set_id,'subject','Mathematics','topic',topic,'kind','topic',
    'slot',slot,'eligibleExams',jsonb_build_array('NDA'),'questions',jsonb_agg(content order by position))
  from math_verified group by set_id,topic,slot having count(*)=25
)
${reportOnly ?
  `select count(*) sets, sum(jsonb_array_length(e->'questions')) questions,
    (select count(distinct q->>'question_id') from envelopes cross join lateral jsonb_array_elements(e->'questions') q) distinct_questions
    from envelopes;` :
  `select jsonb_build_object('sourceLockSha256',${sqlText(plan.sourceLockSha256)},
    'expectedSets',${plan.batches.length+plan.mathSets.length},
    'sets',coalesce(jsonb_agg(jsonb_build_object('body', e::text,'sha256',encode(sha256(convert_to(e::text,'UTF8')),'hex')) order by e->>'setId'),'[]'::jsonb))
    from envelopes;`}
rollback;\n`;
}

export function heldImportSql(plan, bundle, releaseId) {
  assert(typeof releaseId === 'string' && /^[a-z0-9][a-z0-9-]{2,70}$/.test(releaseId), 'Invalid release ID');
  const sets = new Set([...plan.batches, ...plan.mathSets].map(x=>x.setId));
  assert(bundle.sourceLockSha256 === plan.sourceLockSha256 && bundle.expectedSets === sets.size &&
    Array.isArray(bundle.sets) && bundle.sets.length === sets.size, 'Private source export is incomplete or not current');
  const ids = new Set();
  const calls = bundle.sets.map((x) => {
    assert(typeof x.body === 'string' && sha(x.body) === x.sha256, 'Private export envelope checksum mismatch');
    const set = JSON.parse(x.body);
    assert(sets.delete(set.setId) && Array.isArray(set.questions) && set.questions.length === 25, 'Invalid or duplicated set');
    for (const q of set.questions) {
      assert(typeof q.question_id === 'string' && !ids.has(q.question_id), 'Repeated or missing question ID');
      ids.add(q.question_id);
    }
    return `select dp_sectional.import_held_set(${sqlText(releaseId)},${sqlText(bundle.sourceLockSha256)},${sqlText(x.sha256)},${sqlText(x.body)}::jsonb);`;
  });
  return 'begin;\nset local standard_conforming_strings = on;\n' + calls.join('\n') + '\ncommit;\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , mode, path, out, bundlePath, releaseId] = process.argv;
  if (!path || !out || !['preflight','export','import'].includes(mode)) throw new Error('Usage: node sectional-inventory.mjs preflight|export|import PRIVATE_MATH_ORDER.json NEW_PRIVATE_OUTPUT.sql [PRIVATE_EXPORT.json RELEASE_ID]');
  const plan = inventoryPlan(JSON.parse(readFileSync(path,'utf8')));
  const content = mode === 'import'
    ? heldImportSql(plan, JSON.parse(readFileSync(bundlePath,'utf8')), releaseId)
    : sourceSql(plan, mode === 'preflight');
  writeFileSync(out, content, { mode: 0o600, flag: 'wx' });
}
