import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { runScheduledEditorial } from './run-current-affairs-actions.mjs';

const require = createRequire(import.meta.url);
test('founder identity requires a server-verified, email-confirmed Supabase user', async () => {
  const env = { ADMIN_EMAIL: 'founder@example.invalid' };
  let user = null;
  let error = null;
  const load = require('./test-support/load-ts.cjs')({ 'server-only': {},
    '@/lib/supabase/server': { createClient: async () => ({ auth: { getUser: async () => ({ data: { user }, error }) } }) },
  }, { process: { env } });
  const { editorialIdentity } = load('frontend/src/lib/current-affairs/editorial-server.ts');
  assert.equal(await editorialIdentity(), 'anonymous');
  user = { email: env.ADMIN_EMAIL, email_confirmed_at: null };
  assert.equal(await editorialIdentity(), 'learner');
  user = { email: 'student@example.invalid', email_confirmed_at: '2026-11-30' };
  assert.equal(await editorialIdentity(), 'learner');
  user.email = 'FOUNDER@example.invalid';
  assert.equal(await editorialIdentity(), 'founder');
  error = { message: 'Invalid session' };
  assert.equal(await editorialIdentity(), 'anonymous');
});

test('preview publication only accepts explicit isolated staging allowlist', () => {
  const env = { CURRENT_AFFAIRS_WEB_PUBLISH_ENABLED: 'true', SUPABASE_SERVICE_ROLE_KEY: 'synthetic',
    VERCEL_ENV: 'preview', NEXT_PUBLIC_SUPABASE_URL: 'https://pxfstrzceyxnweeaydvz.supabase.co' };
  const load = require('./test-support/load-ts.cjs')({ 'server-only': {}, '@/lib/supabase/server': {} }, { process: { env } });
  const server = load('frontend/src/lib/current-affairs/editorial-server.ts');
  assert.equal(server.webPublicationEnabled(), false);
  env.CURRENT_AFFAIRS_STAGING_PROJECT_REF = 'pxfstrzceyxnweeaydvz';
  assert.equal(server.webPublicationEnabled(), true);
  env.NEXT_PUBLIC_SUPABASE_URL = 'https://afhwegrxnvgsqbqadvwr.supabase.co';
  assert.equal(server.webPublicationEnabled(), false);
  assert.throws(() => server.editorialService(), /unavailable/);
  env.VERCEL_ENV = 'production';
  assert.equal(server.webPublicationEnabled(), true);
  env.NEXT_PUBLIC_SUPABASE_URL = 'https://pxfstrzceyxnweeaydvz.supabase.co';
  assert.equal(server.webPublicationEnabled(), false);
});

test('Actions runner freezes cutoff, strips output and cleans private manifest', async () => {
  const env = { CA_EDITORIAL_TARGET: 'staging', NEXT_PUBLIC_SUPABASE_URL: 'https://pxfstrzceyxnweeaydvz.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'synthetic', CA_EDITORIAL_ADAPTERS_JSON: JSON.stringify({ feeds: [], primaryHosts: [], verify: ['synthetic'], assemble: ['synthetic'] }) };
  let path;
  const digest = 'a'.repeat(64);
  const result = await runScheduledEditorial(env, async (command, args, options) => {
    assert.equal(args[1], '2026-11-29');
    path = args[2];
    assert.ok(JSON.parse(await readFile(path, 'utf8')).verify);
    assert.equal(options.env.CA_EDITORIAL_ADAPTERS_JSON, undefined);
    assert.equal(options.env.DP_EDITORIAL_METADATA_ONLY, '1');
    return { stdout: JSON.stringify({ draftId: `2026-11-29-${digest}`, sha256: digest, snapshot: 'PRIVATE SENTINEL' }), stderr: 'PRIVATE SENTINEL' };
  }, Date.parse('2026-11-30T03:29:00Z'));
  assert.deepEqual(result, { draftId: `2026-11-29-${digest}`, sha256: digest });
  await assert.rejects(access(path));
  await assert.rejects(runScheduledEditorial({ ...env, NEXT_PUBLIC_SUPABASE_URL: 'https://afhwegrxnvgsqbqadvwr.supabase.co' }), /selected database/);
  await assert.rejects(runScheduledEditorial(env, async (_, args) => { path = args[2]; throw new Error('PRIVATE SENTINEL'); }));
  await assert.rejects(access(path));
});
