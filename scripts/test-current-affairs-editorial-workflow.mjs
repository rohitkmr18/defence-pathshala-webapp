import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import { buildPublishingRequest } from './publish-approved-current-affairs.mjs';
import { missingDiscoveryGroups, reportingWindow, rubric, runEditorial, verifyPrimarySources } from './run-current-affairs-editorial.mjs';

const require = createRequire(import.meta.url);
const execute = promisify(execFile);
const { edition } = require('./test-support/editorial-fixture.cjs');
const load = require('./test-support/load-ts.cjs')({}, { Request, Response, Buffer, TextDecoder });
const { handlePublishingRequest } = load('frontend/src/lib/current-affairs/automation-handler.ts');
const { handleEditorialApproval, handleEditorialReview } = load('frontend/src/lib/current-affairs/editorial-review.ts');
const date = '2026-11-28';
const now = Date.parse('2026-11-28T04:30Z');
const hash = source => createHash('sha256').update(source).digest('hex');
const sql = path => readFileSync(path, 'utf8');
const fakeEvent = {
  action: 'opened', repository: { full_name: 'rohitkmr18/defence-pathshala-webapp', id: 1387974858 },
  sender: { id: 321342611 },
  issue: { title: 'DP Current Affairs: publish ' + date, number: 123, user: { id: 321342611 } },
};

async function database(t) {
  const container = process.env.DP_EDITORIAL_TEST_DB;
  if (!container || !/^dp-ca-[a-z0-9-]+$/.test(container)) throw new Error('Set DP_EDITORIAL_TEST_DB to the isolated PostgreSQL container name');
  const name = 'editorial_' + randomUUID().replaceAll('-', '');
  async function psql(database, statement) {
    const { stdout } = await execute('docker', [
      'exec', container, 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1',
      '-v', 'VERBOSITY=verbose', '-U', 'postgres', '-d', database, '-c', statement,
    ]);
    return stdout.trim();
  }
  await psql('postgres', 'create database ' + name);
  t.after(() => psql('postgres', 'drop database ' + name));
  let role = '';
  const db = {
    async exec(statement) {
      // Each psql invocation is a separate connection. Apply role changes to
      // subsequent calls while allowing fixture setup and bounded fault injection.
      const roles = [...statement.matchAll(/(?:^|;\s*)(reset role|set role (\w+))(?=;|$)/g)];
      const result = await psql(name, role + statement);
      if (roles.length) role = roles.at(-1)[2] ? 'set role ' + roles.at(-1)[2] + ';' : '';
      return result;
    },
    async query(statement, parameters = []) {
      const sql = statement.replace(/\$(\d+)/g, (_, index) => {
        const value = parameters[index - 1];
        return value === null ? 'null' : "'" + String(value).replaceAll("'", "''") + "'";
      });
      const stdout = await psql(name, role + "select coalesce(json_agg(row_to_json(q)), '[]') from (" + sql + ") q");
      return { rows: JSON.parse(stdout) };
    },
  };
  const schema = sql('scripts/test-current-affairs-db-rollback.cjs').match(/const schema = `([\s\S]*?)`;/)[1]
    .replace(/^create role .*;$/gm, '');
  await db.exec(schema);
  await db.exec(`alter default privileges in schema public grant execute on functions to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;`);
  await db.exec(`
    create table public.questions(id uuid primary key, question_id text unique, is_active boolean, content_eligible boolean, production_eligible boolean, paper text);
    create view public.v_dp_question_intelligence_v2 as select * from public.questions where is_active;
    grant select, update on public.questions to service_role;
    grant select on public.v_dp_question_intelligence_v2 to service_role;
    insert into public.questions values (gen_random_uuid(), 'CDS_II_2026_GK_011', true, true, true, 'General Knowledge');
  `);
  for (const migration of ['20261008060157_atomic_current_affairs_publish', '20261009170716_approved_editorial_source', '20261128050329_current_affairs_editorial_workflow']) {
    const directory = migration.startsWith('20261128') ? 'pending' : 'migrations';
    await db.exec(sql('supabase/' + directory + '/' + migration + '.sql'));
  }
  await db.exec('set role service_role');
  return db;
}

const save = (db, snapshot, digest = hash(snapshot)) => db.query('select ca_save_editorial_draft($1,$2,$3)', [date, digest, snapshot]);
const transition = db => async ({ day, step, token, action, output }) => (await db.query(
  'select ca_editorial_stage($1,$2::smallint,$3,$4,$5) result', [day, step, token, action, output === undefined ? null : JSON.stringify(output)],
)).rows[0].result;

test('isolated PostgreSQL protects exact draft bytes, immutable revisions and editorial access', async t => {
  const db = await database(t);
  const snapshot = JSON.stringify({ edition: edition(date), evidence: 'source proof — भारत' });
  await Promise.all([save(db, snapshot), save(db, snapshot)]);
  const { rows } = await db.query('select package, sha256 from ca_editorial_drafts');
  assert.deepEqual(rows, [{ package: snapshot, sha256: hash(snapshot) }]);
  await assert.rejects(save(db, snapshot.replace('भारत', 'tampered'), hash(snapshot)), /check constraint/);
  await assert.rejects(db.exec("update ca_editorial_drafts set package='{}'"), /permission denied/);
  await assert.rejects(db.exec('delete from ca_editorial_drafts'), /permission denied/);
  for (const role of ['anon', 'authenticated']) {
    await db.exec('reset role; set role ' + role);
    for (const table of ['ca_editorial_drafts', 'ca_editorial_stages', 'ca_editorial_events']) {
      await assert.rejects(db.query('select * from ' + table), /permission denied/);
    }
    await assert.rejects(save(db, snapshot), /permission denied/);
    await assert.rejects(db.query('select ca_publish_editorial($1,$2)', [date, hash(snapshot)]), /permission denied/);
    await assert.rejects(transition(db)({ day: date, step: 1, token: randomUUID(), action: 'claim' }), /permission denied/);
  }
});

test('daily orchestration resumes validated checkpoints and publishes only the approved revision in isolation', async t => {
  const db = await database(t);
  const window = reportingWindow(date, now);
  assert.deepEqual(window, { start: '2026-11-27T03:30:00.000Z', end: '2026-11-28T03:30:00.000Z' });
  assert.throws(() => reportingWindow(date, Date.parse('2026-11-28T03:29Z')), /still open/);
  const { approvedEditorial, ...fields } = edition(date);
  const verify = { warnings: [], stories: fields.stories.map(story => ({
    headline: story.headline, eventAt: '2026-11-28T08:59:59+05:30',
    sources: [story.sourceUrl, story.mcqs[0].sourceUrl].map(url => ({ url, checkedAt: '2026-11-28T03:35:00Z', supports: 'Synthetic evidence' })),
    context: [], scores: { ...rubric, pyqLikelihood: 15 }, penalties: [],
  })) };
  const attempts = [];
  const deps = {
    date, now, stage: transition(db),
    checkPyqs: async ids => assert.deepEqual(ids, ['CDS_II_2026_GK_011']),
    async run(name) {
      attempts.push(name);
      if (name === 'discover') return { window, candidates: ['synthetic'], coverage: [{ group: 'india', status: 'limited_history' }] };
      if (name === 'verify') return verify;
      if (attempts.filter(stage => stage === 'assemble').length === 1) return { ...fields, summary: '' };
      return fields;
    },
  };
  await assert.rejects(runEditorial(deps), /assemble failed: Invalid editorial edition/);
  assert.equal((await db.query('select * from ca_editorial_drafts')).rows.length, 0);
  const result = await runEditorial(deps);
  assert.deepEqual(attempts, ['discover', 'verify', 'assemble', 'assemble']);
  assert.deepEqual(await runEditorial(deps), result);
  const events = (await db.query('select event from ca_editorial_events where stage=3 order by occurred_at')).rows;
  assert.deepEqual(events.map(row => row.event), ['started', 'failed', 'started', 'completed']);
  assert.equal(JSON.parse(result.snapshot).edition.approvedEditorial.source, approvedEditorial.source);
  assert.deepEqual((await db.query('select package from ca_editorial_drafts')).rows, [{ package: result.snapshot }]);
  assert.deepEqual(JSON.parse(result.snapshot).evidence.warnings,
    ['Discovery coverage unavailable for india, international, independent']);
  const snapshot = JSON.stringify({ ...JSON.parse(result.snapshot), evidence: { ...verify, warnings: ['Reviewed again'] } });
  const digest = hash(snapshot);
  await save(db, snapshot);
  const body = { schemaVersion: 2, operation: 'publish', approved: true, draftId: date + '-' + digest, sha256: digest };
  function build(payload, event = fakeEvent) {
    return buildPublishingRequest({ ...event, issue: { ...event.issue, body: JSON.stringify(payload) } }, '1234');
  }
  assert.throws(() => build({ ...body, approved: false }), /approval/);
  assert.throws(() => build({ ...body, sha256: result.sha256 }), /approval/);
  assert.throws(() => build(body, { ...fakeEvent, sender: { id: 99 } }), /Unauthorised/);
  const call = async (digest, legacy = null) => {
    try {
      const { rows } = await db.query('select ca_publish_editorial($1,$2,$3) id', [date, digest, legacy && JSON.stringify(legacy)]);
      return { id: rows[0].id };
    } catch (error) {
      return { errorCode: /draft approval/i.test(error.message) ? 'draft_approval' : error.stderr?.match(/ERROR:\s+(\w{5}):/)?.[1] };
    }
  };
  const handler = (request, production = true) => handlePublishingRequest(new Request('https://local.example', {
    method: 'POST', headers: { Authorization: 'Bearer synthetic' }, body: JSON.stringify(request),
  }), {
    verify: async () => ({ actor: 'founder', runId: '1234', runAttempt: '1' }),
    production, ready: () => true, publishDraft: async (_, sha) => call(sha),
    publish: legacy => call(null, legacy), audit: () => {},
  });
  assert.equal((await handler({ ...build(body), sha256: result.sha256 })).status, 422);
  assert.equal((await handler(build(body), false)).status, 403);
  assert.equal((await handler(build({ ...body, draftId: result.draftId, sha256: result.sha256 }))).status, 409);
  const missing = 'f'.repeat(64);
  assert.equal((await handler(build({ ...body, draftId: date + '-' + missing, sha256: missing }))).status, 409);
  assert.equal((await handler(build({ schemaVersion: 1, operation: 'publish', approved: true, edition: edition(date) }))).status, 409);
  assert.equal((await db.query('select * from current_affairs_posts')).rows.length, 0);
  const response = await handler(build(body));
  assert.equal(response.status, 200);
  const stored = (await db.query('select published, approved_editorial_source, approved_editorial_sha256 from current_affairs_posts')).rows;
  assert.deepEqual(stored, [{ published: true, approved_editorial_source: approvedEditorial.source, approved_editorial_sha256: approvedEditorial.sha256 }]);
  assert.equal((await handler(build(body))).status, 409);
});

test('private review authenticates before lookup and delivers exact bytes with no cache', async t => {
  const db = await database(t);
  const snapshot = JSON.stringify({ edition: edition(date), evidence: 'private' });
  await save(db, snapshot);
  let reads = 0;
  const review = authorized => handleEditorialReview(new Request('https://local.example/review?date=' + date), {
    isFounder: async () => authorized,
    async read() {
      reads++;
      return (await db.query('select sha256, package from ca_editorial_drafts order by revision desc limit 1')).rows[0];
    },
  });
  assert.equal((await review(false)).status, 401);
  assert.equal(reads, 0);
  const response = await review(true);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(await response.json(), { draftId: date + '-' + hash(snapshot), sha256: hash(snapshot), snapshot });
});

test('single browser approval enforces origin, identity and exact atomic revision', async t => {
  const db = await database(t);
  const original = JSON.stringify({ edition: edition(date), evidence: 'original' });
  const revised = JSON.stringify({ edition: edition(date), evidence: 'revised' });
  await save(db, original);
  await save(db, revised);
  const origin = 'https://local.example';
  const call = (digest, { founder = true, enabled = true, requestOrigin = origin } = {}) =>
    handleEditorialApproval(new Request(origin + '/review', {
      method: 'POST', headers: { origin: requestOrigin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ draftId: date + '-' + digest, sha256: digest }),
    }), { isFounder: async () => founder, enabled: () => enabled, publish: async (day, digest) => {
      try { return (await db.query('select ca_publish_editorial($1,$2) id', [day, digest])).rows[0]; }
      catch (error) { return { errorCode: error.message.includes('draft approval') ? 'draft_approval' : error.stderr?.match(/23505/)?.[0] }; }
    } });
  assert.equal((await call(hash(revised), { requestOrigin: 'https://other.example' })).status, 403);
  assert.equal((await call(hash(revised), { founder: false })).status, 401);
  assert.equal((await call(hash(revised), { enabled: false })).status, 403);
  assert.equal((await call(hash(original))).status, 409);
  assert.equal((await call(hash(revised))).status, 200);
  assert.equal((await call(hash(revised))).status, 409);
});

test('canonical PYQ checks and bounded legacy exceptions enforce the database boundary', async t => {
  const db = await database(t);
  const eligible = async () => (await db.query("select ca_check_editorial_pyqs(array['CDS_II_2026_GK_011']) eligible")).rows[0].eligible;
  assert.equal(await eligible(), true);
  for (const flag of ['production_eligible', 'content_eligible', 'is_active']) {
    await db.exec('reset role; update questions set ' + flag + '=false; set role service_role');
    assert.equal(await eligible(), false);
    await db.exec('reset role; update questions set ' + flag + '=true; set role service_role');
  }
  const legacy = edition(date);
  const args = [date, JSON.stringify(legacy)];
  const publish = () => db.query('select ca_publish_editorial($1,null,$2) id', args);
  await assert.rejects(publish(), /legacy exception missing or expired/);
  const digest = legacy.approvedEditorial.sha256;
  const addException = (granted, expires) => `insert into ca_legacy_publish_exceptions
    values ('${date}', '${digest}', 'isolated legacy exception', ${granted}, ${expires});`;
  await assert.rejects(db.exec(addException('now()', "now()+interval '1 hour'")), /permission denied/);
  await db.exec('reset role; ' + addException("now()-interval '6 hours'", "now()-interval '1 hour'") + 'set role service_role');
  await assert.rejects(publish(), /legacy exception missing or expired/);
  await db.exec("reset role; update ca_legacy_publish_exceptions set granted_at=now(), expires_at=now()+interval '1 hour'; set role service_role");
  assert.ok((await publish()).rows[0].id);
  await db.exec('reset role; grant execute on function ca_check_editorial_pyqs(text[]) to authenticated; set role authenticated');
  await assert.rejects(eligible(), /Only service_role/);
});

test('daily source gate fails on missing groups and mismatched window', () => {
  const window = reportingWindow(date, now);
  const coverage = [
    { group: 'india', status: 'limited_history' },
    { group: 'international', status: 'checked' },
    { group: 'independent', status: 'checked' },
  ];
  const discovery = { window, coverage, candidates: [] };
  assert.deepEqual(missingDiscoveryGroups(discovery, window), ['india']);
  coverage.push({ group: 'india', status: 'checked', kind: 'official_html' });
  assert.deepEqual(missingDiscoveryGroups(discovery, window), []);
  assert.throws(() => missingDiscoveryGroups(discovery, { ...window, start: window.end }), /exact reporting window/);
});

test('primary verification rejects unsupported facts and ambiguous MCQ answers', async () => {
  const url = 'https://pib.gov.in/release';
  const excerpt = 'The official result records growth of 8.2 percent in the second quarter.';
  const eventAt = '2026-11-28T01:00:00Z';
  const story = { sourceUrl: url, keyFacts: ['growth of 8.2 percent'],
    mcqs: [{ sourceUrl: url, correctOption: 'A', options: { A: '8.2 percent', B: '3.4 percent' } }] };
  const evidence = { stories: [{ eventAt, sources: [{ url, excerpt }] }] };
  const discovery = { candidates: [{ url, publishedAt: eventAt }] };
  const fetchPages = async () => ({ [url]: { text: excerpt, sha256: hash(excerpt), checkedAt: '2026-11-28T07:00:00Z' } });
  await verifyPrimarySources({ stories: [story] }, evidence, discovery, ['pib.gov.in'], fetchPages);
  assert.equal(evidence.stories[0].sources[0].responseSha256, hash(excerpt));
  story.keyFacts = ['growth of 18.2 percent'];
  await assert.rejects(verifyPrimarySources({ stories: [story] }, evidence, discovery, ['pib.gov.in'], fetchPages), /Key fact/);
  story.keyFacts = [];
  story.mcqs[0].correctOption = 'B';
  await assert.rejects(verifyPrimarySources({ stories: [story] }, evidence, discovery, ['pib.gov.in'], fetchPages), /MCQ key/);
});

test('persistent leases fence lost attempts and cap retries', async t => {
  const db = await database(t);
  const stage = transition(db);
  const op = (action, token, output) => stage({ day: date, step: 1, action, token, output });
  const first = randomUUID();
  assert.equal((await op('claim', first)).status, 'claimed');
  assert.equal((await op('claim', randomUUID())).status, 'busy');
  await db.exec("update ca_editorial_stages set lease_until=now()-interval '1 second'");
  for (let i = 0; i < 2; i++) {
    const token = randomUUID();
    assert.equal((await op('claim', token)).status, 'claimed');
    assert.equal((await op('complete', first, {})).status, 'lost_lease');
    assert.equal((await op('fail', token)).status, 'failed');
  }
  assert.equal((await op('claim', randomUUID())).status, 'exhausted');
  assert.equal((await db.query("select * from ca_editorial_events where event='expired'")).rows.length, 1);
});

test('isolated rehearsal using exported historical primary-source evidence', { skip: !process.env.DP_EDITORIAL_SOURCE_REPLAY }, async t => {
  const db = await database(t);
  const source = JSON.parse(readFileSync(process.env.DP_EDITORIAL_SOURCE_REPLAY, 'utf8'));
  const day = source.date;
  const window = reportingWindow(day);
  const { approvedEditorial, ...fields } = edition(day);
  const story = fields.stories[0];
  fields.title = source.headline;
  fields.summary = source.summary;
  fields.stories = [story];
  Object.assign(story, {
    headline: source.headline, summary: source.summary, whatHappened: source.summary,
    whyItMatters: 'The release distinguishes constant-price growth from nominal output.',
    editorialMarkdown: source.markdown, sourceUrl: source.url, sourceDate: source.sourceDate,
    keyFacts: source.facts, linkedPyqIds: [],
    mcqs: source.questions.map(q => ({ ...story.mcqs[0], ...q,
      sourceUrl: source.url, examEdge: 'Compare period definitions and the constant-price basis.' })),
  });
  const discovered = { window, coverage: [{ status: 'replay', group: 'india' }],
    candidates: [{ url: source.url, publishedAt: source.eventAt }] };
  const verified = { warnings: ['Historical excerpt replay only; no PYQ eligibility asserted.'],
    stories: [{ headline: source.headline, eventAt: source.eventAt, context: [],
      scores: { ...rubric, pyqLikelihood: 15 }, penalties: [],
      sources: source.excerpts.map(excerpt => ({ url: source.url, supports: 'Extractive evidence', excerpt })) }] };
  const exportedText = source.excerpts.join(' ');
  const result = await runEditorial({
    date: day, stage: transition(db), checkPyqs: async ids => assert.deepEqual(ids, []),
    run: async name => ({ discover: discovered, verify: verified, assemble: fields })[name],
    checkSources: (manuscript, evidence, discovery) => verifyPrimarySources(manuscript, evidence, discovery,
      [new URL(source.url).hostname], async () => ({ [source.url]: {
        text: exportedText, sha256: hash(exportedText), checkedAt: new Date().toISOString(),
      } })),
  });
  const privateRequest = new Request('https://local.example/review?date=' + day);
  const read = async () => (await db.query('select sha256, package from ca_editorial_drafts where edition_date=$1', [day])).rows[0];
  const reviewed = await (await handleEditorialReview(privateRequest, { isFounder: async () => true, read })).json();
  assert.deepEqual(reviewed, result);
  const { draftId, sha256 } = reviewed;
  assert.equal(hash(reviewed.snapshot), sha256);
  const event = { ...fakeEvent, issue: { ...fakeEvent.issue, title: 'DP Current Affairs: publish ' + day,
    body: JSON.stringify({ schemaVersion: 2, operation: 'publish', approved: true, draftId, sha256 }) } };
  const authorization = buildPublishingRequest(event, '1234');
  const response = await handlePublishingRequest(new Request('https://local.example', {
    method: 'POST', headers: { Authorization: 'Bearer synthetic' }, body: JSON.stringify(authorization),
  }), {
    verify: async () => ({ actor: 'founder', runId: '1234', runAttempt: '1' }),
    ready: () => true, production: true, audit: () => {},
    publishDraft: async (date, digest) => (await db.query('select ca_publish_editorial($1,$2) id', [date, digest])).rows[0],
  });
  assert.equal(response.status, 200);
  const { rows } = await db.query('select approved_editorial_source, published from current_affairs_posts');
  assert.equal(rows[0].approved_editorial_source, JSON.parse(reviewed.snapshot).edition.approvedEditorial.source);
  assert.equal(rows[0].published, true);
  t.diagnostic('Isolated replay: ' + day + ', package SHA-256 ' + sha256);
});
