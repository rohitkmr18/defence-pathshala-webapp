// Exercises the double marking in capf-p2-server with a fake fetch: no network, no database.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

const src = new URL('../', import.meta.url).href;
const stubs = { '@/lib/supabase/server': 'export async function createClient(){return {};}' };
register('data:text/javascript,' + encodeURIComponent(`
const src=${JSON.stringify(src)}, stubs=${JSON.stringify(stubs)};
export async function resolve(specifier, context, next) {
  if (Object.hasOwn(stubs,specifier)) return {url:'data:text/javascript,'+encodeURIComponent(stubs[specifier]),shortCircuit:true};
  if (specifier.startsWith('@/')) return next(new URL(specifier.slice(2)+'.ts',src).href,context);
  try { return await next(specifier,context); }
  catch(e) { if(specifier.startsWith('.')&&!/\\\\.[cm]?[jt]s$/.test(specifier)) return next(specifier+'.ts',context);throw e; }
}`));

const { ESSAY_RUBRIC, findTarget } = await import('../lib/capf-p2-evaluator.ts');
const { evaluateWithModel, capfP2Markers, capfP2Model, EvaluatorBusy } = await import('../lib/capf-p2-server.ts');

const target = findTarget(2024, 1, 'c');
const opts = { mode: 'typed', answerText: 'x '.repeat(300), wordCount: 300 };
const mark = (score) => ({ criteria: ESSAY_RUBRIC.map((c) => ({ id: c.id, level: 'L3', score: Math.min(c.max, score), comment: 'c', evidence: 'e', to_gain: 'g' })), answer_language: 'en', flags: [], factual_errors: 0, strengths: [], improvements: [], examiner_note: 'n', unreadable: false });

function fakeFetch(t, plan) {
  const calls = [];
  const prior = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    const who = String(url).includes('anthropic') ? 'claude' : 'gemini';
    calls.push({ who, body });
    const next = plan[who].shift();
    if (typeof next === 'number' && next >= 400) return new Response('{}', { status: next });
    if (who === 'claude') return Response.json({ content: [{ type: 'tool_use', name: 'submit_evaluation', input: mark(next) }], usage: { input_tokens: 10, output_tokens: 20 } });
    return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(mark(next)) }] } }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 20, thoughtsTokenCount: 5 } });
  };
  t.after(() => { globalThis.fetch = prior; });
  return calls;
}
function env(t, values) {
  for (const k of ['GEMINI_API_KEY', 'ANTHROPIC_API_KEY', 'CAPF_P2_MARKERS', 'CAPF_P2_MODEL', 'CAPF_P2_CALIBRATE', 'VERCEL_ENV', 'CAPF_P2_GEMINI_THINKING']) {
    const prior = process.env[k];
    if (k in values) process.env[k] = values[k]; else delete process.env[k];
    t.after(() => { if (prior === undefined) delete process.env[k]; else process.env[k] = prior; });
  }
}

test('with both keys, Claude and Gemini mark separately and the marks are averaged', async (t) => {
  env(t, { GEMINI_API_KEY: 'g', ANTHROPIC_API_KEY: 'a' });
  const calls = fakeFetch(t, { claude: [2], gemini: [2] });
  assert.equal(capfP2Model(), 'claude-haiku-5-5+gemini-3.8-flash');
  const r = await evaluateWithModel(target, opts);
  assert.equal(calls.length, 2);
  assert.deepEqual(r.markings.map((m) => m.model), ['claude-haiku-5-5', 'gemini-3.8-flash']);
  assert.ok(r.input.criteria.every((c) => c.score === 2), 'two agreeing markings need no third');
  assert.equal(r.outputTokens, 20 + 25, 'Gemini thinking tokens count as output');
  const gemini = calls.find((c) => c.who === 'gemini').body;
  assert.deepEqual(gemini.generationConfig.thinkingConfig, { thinkingLevel: 'low' }, 'thinking is kept short');
  assert.doesNotMatch(JSON.stringify(calls.map((c) => c.body)), /@|user_id/);
});

test('totals more than 2 apart get a third marking, and the outlier is dropped', async (t) => {
  env(t, { GEMINI_API_KEY: 'g', ANTHROPIC_API_KEY: 'a' });
  const calls = fakeFetch(t, { claude: [1, 3], gemini: [3] });
  const r = await evaluateWithModel(target, opts);
  assert.equal(calls.length, 3);
  assert.equal(r.markings.length, 2);
  assert.ok(r.markings.every((m) => m.total >= 10), 'the low outlier does not count');
});

test('one failed marking still gives a result; all failing is reported as busy', async (t) => {
  env(t, { GEMINI_API_KEY: 'g', ANTHROPIC_API_KEY: 'a' });
  fakeFetch(t, { claude: [3], gemini: [503, 503, 503] });
  const r = await evaluateWithModel(target, opts);
  assert.equal(r.markings.length, 1);
  fakeFetch(t, { claude: [529], gemini: [429] });
  await assert.rejects(evaluateWithModel(target, opts), EvaluatorBusy);
});

test('with one key, that model marks twice; listed markers without a key are skipped', async (t) => {
  env(t, { GEMINI_API_KEY: 'g' });
  assert.deepEqual(capfP2Markers().map((m) => m.model), ['gemini-3.8-flash', 'gemini-3.8-flash']);
  env(t, { GEMINI_API_KEY: 'g', CAPF_P2_MARKERS: 'claude:claude-sonnet-5-6,gemini:gemini-3.8-flash' });
  assert.deepEqual(capfP2Markers().map((m) => m.model), ['gemini-3.8-flash', 'gemini-3.8-flash']);
  env(t, {});
  assert.deepEqual(capfP2Markers(), []);
});

test('calibration models run only on previews and are reported with tokens', async (t) => {
  env(t, { GEMINI_API_KEY: 'g', ANTHROPIC_API_KEY: 'a', VERCEL_ENV: 'preview', CAPF_P2_CALIBRATE: 'claude:claude-sonnet-5-6' });
  fakeFetch(t, { claude: [2, 3], gemini: [2] });
  const r = await evaluateWithModel(target, opts);
  assert.equal(r.calibration.length, 1);
  assert.equal(r.calibration[0].model, 'claude-sonnet-5-6');
  assert.equal(r.calibration[0].inputTokens, 10);
  env(t, { GEMINI_API_KEY: 'g', ANTHROPIC_API_KEY: 'a', VERCEL_ENV: 'production', CAPF_P2_CALIBRATE: 'claude:claude-sonnet-5-6' });
  fakeFetch(t, { claude: [2], gemini: [2] });
  assert.equal((await evaluateWithModel(target, opts)).calibration, undefined);
});
