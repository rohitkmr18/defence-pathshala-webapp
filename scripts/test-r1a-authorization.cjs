const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createPrivateKey, generateKeyPairSync } = require('node:crypto');
const createLoader = require('./test-support/load-ts.cjs');

const origin = 'https://app.fixture.invalid';
const projectUrl = 'https://supabase.fixture.invalid';
const userId = '00000000-0000-4000-8000-000000000001';
const administrator = { id: userId, role: 'authenticated' };
const accessToken = 'synthetic-human-access-token';
const serviceKey = 'synthetic-supabase-service-role';
const readKey = 'synthetic-search-console-read-token';
const writeKey = 'synthetic-search-console-write-token';

function setup(overrides = {}) {
  const state = {
    session: { access_token: accessToken },
    user: administrator,
    profile: { role: 'admin' },
    ...overrides,
  };
  const calls = [];
  const env = {
    BACKEND_URL: 'https://backend.fixture.invalid',
    NEXT_PUBLIC_SUPABASE_URL: projectUrl,
    SUPABASE_SERVICE_ROLE_KEY: serviceKey,
    SEARCH_CONSOLE_READ_TOKEN: readKey,
    SEARCH_CONSOLE_WRITE_TOKEN: writeKey,
    ...state.env,
  };

  const supabase = {
    auth: {
      async getSession() { return { data: { session: state.session }, error: state.sessionError }; },
      async getUser(token) {
        calls.push(['verify', token]);
        return { data: { user: state.user }, error: state.userError };
      },
    },
    from(table) {
      calls.push(['table', table]);
      const query = new Proxy({}, {
        get(_target, name) {
          if (name === 'then') {
            return (resolve, reject) => Promise.resolve({
              data: state.rows?.[table], error: state.errors?.[table],
            }).then(resolve, reject);
          }
          if (name === 'maybeSingle' && table === 'profiles') {
            return async () => {
              if (state.roleException) throw state.roleException;
              return { data: state.profile, error: state.roleError };
            };
          }
          if (name === 'single' || name === 'maybeSingle') return () => query;
          return (...args) => { calls.push([table, name, ...args]); return query; };
        },
      });
      return query;
    },
  };
  const load = createLoader({
    'next/server': { NextResponse: { json: Response.json.bind(Response) } },
    '@/lib/supabase/server': { createClient: async () => supabase },
    '@/lib/current-affairs/editorial-validation': { validateEditorialEdition() {} },
    '@supabase/supabase-js': { createClient: (url, key) => {
      assert.equal(url, projectUrl);
      assert.equal(key, serviceKey);
      return { async rpc(name, args) {
        calls.push(['rpc', name, args]);
        return { data: 'fixture-post' };
      } };
    } },
    '@/lib/google-search-console': {
      isSearchConsoleConfigured: () => true,
      listSearchConsoleSites: async () => { calls.push(['seo-read']); return { siteEntry: [] }; },
      submitSearchConsoleSitemap: async (url) => { calls.push(['seo-write', url]); },
    },
  }, {
    process: { env },
    AbortSignal,
    console: { info: (...args) => calls.push(['audit', ...args]), error: () => {} },
    async fetch(target, init) {
      calls.push(['backend', target, init]);
      assert.equal(new URL(target).origin, 'https://backend.fixture.invalid');
      return Response.json(state.backendBody ?? { success: true }, { status: state.backendStatus ?? 200 });
    },
  });
  return {
    state, calls,
    admin: load('frontend/src/lib/admin.ts'),
    route: (path) => load(`frontend/src/app/api/${path}/route.ts`),
  };
}

function request(path, { method = 'GET', headers = {}, body } = {}) {
  const req = new Request(origin + path, { method, headers, body });
  return Object.assign(req, { nextUrl: new URL(req.url) });
}

const sameOrigin = { origin, 'sec-fetch-site': 'same-origin' };
const backendCalls = (calls) => calls.filter(([operation]) => operation === 'backend');
const seoPath = '/api/admin/seo/search-console';

for (const [name, state, status] of [
  ['no session', { session: null }, 401],
  ['student', { profile: { role: 'student' } }, 403],
  ['user metadata', { user: { ...administrator, user_metadata: { role: 'admin' } }, profile: { role: 'student' } }, 403],
  ['app metadata', { user: { ...administrator, app_metadata: { role: 'admin' } }, profile: { role: 'student' } }, 403],
  ['email only', { user: { ...administrator, email: 'admin@fixture.invalid' }, profile: { role: 'student' },
    env: { ADMIN_EMAIL: 'admin@fixture.invalid', NEXT_PUBLIC_ADMIN_EMAIL: 'admin@fixture.invalid' } }, 403],
  ['missing profile', { profile: null }, 403],
  ['invalid role', { profile: { role: 'owner' } }, 403],
  ['role lookup response error', { roleError: new Error('role unavailable') }, 403],
  ['role lookup exception', { roleException: new Error('role unavailable') }, 403],
  ['identity lookup error', { userError: new Error('identity unavailable') }, 401],
  ['machine identity', { user: { id: userId, role: 'service_role' }, session: { access_token: serviceKey } }, 401],
  ['anonymous Supabase identity', { user: { ...administrator, is_anonymous: true } }, 401],
]) {
  test(`${name} has no navigation, SEO, publication or dataset authorization`, async () => {
    const { route, calls } = setup(state);
    const caps = await route('admin/capabilities').GET();
    assert.deepEqual(await caps.json(), { canManageDataset: false });
    assert.equal((await route('admin/sync-stats').GET(request('/api/admin/sync-stats'))).status, status);
    for (const path of ['admin/sync-dataset', 'current-affairs/ingest', 'current-affairs/publish']) {
      const denied = await route(path).POST(request(`/api/${path}`, { method: 'POST', headers: sameOrigin }));
      assert.equal(denied.status, status);
    }
    assert.equal((await route('admin/seo/search-console').GET(request(seoPath + '?action=sites'))).status, status);
    assert.equal((await route('admin/seo/search-console').POST(
      request(seoPath + '?action=submit-sitemap', { method: 'POST', headers: sameOrigin }),
    )).status, status);
    assert.ok(calls.every(([operation, value]) => operation === 'verify' || (operation === 'table' && value === 'profiles') || operation === 'profiles'));
  });
}

test('database administrator capability is reevaluated after role removal', async () => {
  const { state, route, calls } = setup();
  const caps = route('admin/capabilities');
  assert.deepEqual(await (await caps.GET()).json(), { canManageDataset: true });
  state.profile = { role: 'student' };
  assert.deepEqual(await (await caps.GET()).json(), { canManageDataset: false });
  const response = await route('admin/sync-stats').GET(request('/api/admin/sync-stats'));
  assert.equal(response.status, 403);
  assert.equal(backendCalls(calls).length, 0);
});

test('desktop and mobile navigation respect Learn, role and wallet settings independently', async () => {
  const React = require('../frontend/node_modules/react');
  const { renderToStaticMarkup } = require('../frontend/node_modules/react-dom/server');
  for (const pilot of [false, true]) {
    const setupSidebar = createLoader({
      'next/link': ({ href, children, ...props }) => React.createElement('a', { href, ...props }, children),
      'next/navigation': { usePathname: () => '/dashboard/admin', useRouter: () => ({}), useSearchParams: () => new URLSearchParams() },
      '@/lib/use-profile-name': { useProfileName: () => 'Test profile', initialsOf: () => 'TP' },
      '@/lib/learner-mode': { useActivePaper: () => '', useRememberedExamMode: () => '', withPaper: (href) => href },
      '@/components/dashboard/EditTargetModal': () => null,
      '@/components/common/DPLogo': () => null,
      './ExamModeSwitcher': () => null,
    }, { process: { env: pilot ? { NEXT_PUBLIC_LEARN_PILOT: '1' } : {} } });
    const { default: Sidebar } = setupSidebar('frontend/src/components/layout/DashboardSidebar.tsx');
    for (const profile of [{ role: 'admin' }, { role: 'student' }]) {
      const { canManageDataset } = await (await setup({ profile }).route('admin/capabilities').GET()).json();
      for (const mobile of [false, true]) {
        for (const walletOpen of [false, true]) {
          const html = renderToStaticMarkup(React.createElement(Sidebar, { canManageDataset, mobile, walletOpen }));
          assert.equal(html.includes('href="/learn/courses"'), pilot);
          assert.equal(html.includes('href="/admin/monetisation"'), profile.role === 'admin' && walletOpen);
          assert.equal(html.includes('href="/dashboard/admin"'), profile.role === 'admin');
        }
      }
    }
  }
});

test('dataset proxy forwards only the verified bearer and handles independent backend denial', async () => {
  const { route, state, calls } = setup();
  const post = request('/api/admin/sync-dataset?dry_run=true&worksheet_name=questions&actor=untrusted', {
    method: 'POST',
    headers: { ...sameOrigin, authorization: 'Bearer ignored', 'x-admin-key': 'ignored', 'x-actor-id': 'ignored' },
  });
  assert.equal((await route('admin/sync-dataset').POST(post)).status, 200);
  const [forwarded] = backendCalls(calls);
  const [, url, init] = forwarded;
  assert.equal(url.pathname, '/admin/sync-dataset');
  assert.equal(url.searchParams.get('dry_run'), 'true');
  assert.equal(url.searchParams.get('worksheet_name'), 'questions');
  assert.equal(url.searchParams.has('actor'), false);
  assert.equal(JSON.stringify(init.headers), JSON.stringify({ Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }));
  assert.equal(init.redirect, 'error');
  assert.ok(calls.some(([op, value]) => op === 'verify' && value === accessToken));
  assert.ok(calls.some(([table, op, field, value]) => table === 'profiles' && op === 'eq' && field === 'id' && value === userId));
  state.backendStatus = 403;
  state.backendBody = { detail: 'Backend role removed' };
  const denied = await route('admin/sync-stats').GET(request('/api/admin/sync-stats'));
  assert.equal(denied.status, 403);
  assert.deepEqual(await denied.json(), state.backendBody);
});

test('machine bearer and legacy header cannot authorize the dataset proxy', async () => {
  const { route, calls } = setup({ session: null });
  const headers = { ...sameOrigin, authorization: `Bearer ${serviceKey}`, 'x-admin-key': serviceKey };
  assert.equal((await route('admin/sync-dataset').POST(
    request('/api/admin/sync-dataset', { method: 'POST', headers }),
  )).status, 401);
  assert.equal(backendCalls(calls).length, 0);
});

test('cookie-authenticated administrative writes require an exact same origin', async () => {
  const { route, calls } = setup();
  for (const headers of [{}, { origin: 'null' }, { origin: 'https://peer.fixture.invalid' },
    { origin, 'sec-fetch-site': 'cross-site' }]) {
    for (const path of ['admin/sync-dataset', 'current-affairs/ingest', 'current-affairs/publish',
      'admin/seo/search-console']) {
      const response = await route(path).POST(request(`/api/${path}`, { method: 'POST', headers }));
      assert.equal(response.status, 403);
    }
  }
  assert.equal(calls.length, 0);
});

test('human current-affairs publication calls the atomic publisher once and audits the verified actor', async () => {
  const { route, calls } = setup();
  const response = await route('current-affairs/ingest').POST(request('/api/current-affairs/ingest', {
    method: 'POST', headers: sameOrigin, body: JSON.stringify({ title: 'Synthetic edition' }),
  }));
  assert.equal(response.status, 200);
  const rpc = calls.filter(([operation]) => operation === 'rpc');
  assert.equal(rpc.length, 1);
  assert.equal(rpc[0][1], 'publish_current_affairs_edition_atomic');
  assert.ok(calls.some(([op, , event]) => op === 'audit' && event.actorId === userId));
});

test('legacy carousel stores slides beneath its story before exposing the edition', async () => {
  const { route, calls } = setup({ rows: {
    current_affairs_posts: { id: 'post' }, current_affairs_stories: { id: 'story' },
  } });
  const date = '2026-09-21';
  const response = await route('current-affairs/publish').POST(request('/api/current-affairs/publish', {
    method: 'POST',
    headers: sameOrigin,
    body: JSON.stringify({
      date, title: 'Synthetic carousel', summary: 'Fixture slides',
      slides: [{ slideNumber: 1, imageUrl: `${projectUrl}/storage/v1/object/public/current-affairs/${date}/slide-1.png` }],
    }),
  }));
  assert.equal(response.status, 200);
  const draft = calls.find(([table, method]) => table === 'current_affairs_posts' && method === 'insert');
  const slides = calls.find(([table, method]) => table === 'current_affairs_slides' && method === 'insert');
  const publish = calls.find(([table, method]) => table === 'current_affairs_posts' && method === 'update');
  assert.equal(draft[2].published, false);
  assert.equal(slides[2][0].story_id, 'story');
  assert.ok(calls.indexOf(slides) < calls.indexOf(publish));
});

test('SEO machine credentials have distinct read and write scope', async () => {
  const { route, calls } = setup({ session: null, env: { ADMIN_API_KEY: 'old-admin', CRON_SECRET: 'old-cron' } });
  const seo = route('admin/seo/search-console');
  const get = (token) => seo.GET(request(seoPath + '?action=sites', { headers: { authorization: `Bearer ${token}` } }));
  const post = (token) => seo.POST(request(seoPath + '?action=submit-sitemap', {
    method: 'POST', headers: { authorization: `Bearer ${token}` },
  }));
  assert.equal((await get(readKey)).status, 200);
  assert.equal((await post(writeKey)).status, 200);
  assert.equal((await get(writeKey)).status, 401);
  assert.equal((await post(readKey)).status, 401);
  for (const key of [serviceKey, 'old-admin', 'old-cron', accessToken]) {
    assert.equal((await get(key)).status, 401);
    assert.equal((await post(key)).status, 401);
  }
  assert.equal(calls.filter(([operation]) => operation === 'seo-read').length, 1);
  assert.equal(calls.filter(([operation]) => operation === 'seo-write').length, 1);
});

test('verified human admin can use SEO diagnostics and submit the approved sitemap', async () => {
  const { route } = setup();
  const seo = route('admin/seo/search-console');
  assert.equal((await seo.GET(request(seoPath + '?action=sites'))).status, 200);
  const post = (sitemapUrl) => seo.POST(request(seoPath + '?action=submit-sitemap', {
    method: 'POST', headers: sameOrigin, body: JSON.stringify({ sitemapUrl }),
  }));
  assert.equal((await post('https://unapproved.fixture.invalid/sitemap.xml')).status, 400);
  assert.equal((await post('https://www.defencepathshala.in/sitemap.xml')).status, 200);
});

test('Google token exchange uses readonly scope for diagnostics and a separate account for writes', async () => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const key = privateKey.export({ type: 'pkcs8', format: 'pem' });
  const assertions = [];
  const env = {
    GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL: 'read@fixture.invalid',
    GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY: key,
    GOOGLE_SEARCH_CONSOLE_WRITE_CLIENT_EMAIL: 'write@fixture.invalid',
    GOOGLE_SEARCH_CONSOLE_WRITE_PRIVATE_KEY: key,
  };
  const load = createLoader({
    jose: {
      importPKCS8(pem) { return createPrivateKey(pem); },
      SignJWT: class {
        constructor(claims) { this.claims = claims; }
        setProtectedHeader() { return this; }
        setIssuer(issuer) { this.claims.iss = issuer; return this; }
        setAudience() { return this; }
        setIssuedAt() { return this; }
        setExpirationTime() { return this; }
        async sign() { assertions.push(this.claims); return 'synthetic-assertion'; }
      },
    },
  }, { process: { env }, fetch: async (url) => Response.json(url.endsWith('/token') ? { access_token: 'fixture' } : {}) });
  const google = load('frontend/src/lib/google-search-console.ts');
  await google.listSearchConsoleSites();
  await google.submitSearchConsoleSitemap('https://www.defencepathshala.in/sitemap.xml');
  assert.deepEqual(assertions.map(({ scope, iss }) => [scope, iss]), [
    ['https://www.googleapis.com/auth/webmasters.readonly', env.GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL],
    ['https://www.googleapis.com/auth/webmasters', env.GOOGLE_SEARCH_CONSOLE_WRITE_CLIENT_EMAIL],
  ]);
});

test('GitHub OIDC publisher uses public reads for the probe and the existing atomic RPC for writes', async () => {
  const activity = [];
  const publicKey = 'synthetic-public-key';
  const load = createLoader({
    '@/lib/current-affairs/github-identity': {
      async verifyPublishingIdentity(token) {
        if (token !== 'verified-github-fixture') throw new Error('Unknown fixture identity');
        return { actor: 'fixture-publisher', runId: '1234', runAttempt: '1' };
      },
    },
    './editorial-validation': { validateEditorialEdition() {} },
    '@supabase/supabase-js': {
      createClient(_url, key) {
        return {
          from(table) {
            activity.push(['read', key, table]);
            const query = {
              select: () => query,
              eq: () => query,
              limit: async () => ({}),
            };
            return query;
          },
          async rpc(name) {
            activity.push(['write', key, name]);
            return { data: userId };
          },
        };
      },
    },
  }, {
    Buffer, Response,
    console: { info() {} },
    process: { env: {
      NEXT_PUBLIC_SUPABASE_URL: 'https://afhwegrxnvgsqbqadvwr.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: publicKey,
      SUPABASE_SERVICE_ROLE_KEY: serviceKey,
      VERCEL_ENV: 'production',
    } },
  });
  const { POST } = load('frontend/src/app/api/current-affairs/automation/route.ts');
  const run = (operation, token = 'verified-github-fixture') => POST(request('/api/current-affairs/automation', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ schemaVersion: 1, runId: '1234', issueNumber: 1, operation, approved: true, edition: { date: '2026-09-21' } }),
  }));
  assert.equal((await run('connectivity_check')).status, 200);
  assert.equal((await run('publish', serviceKey)).status, 401);
  assert.equal((await run('publish')).status, 200);
  assert.deepEqual(activity, [
    ['read', publicKey, 'current_affairs_posts'],
    ['write', serviceKey, 'publish_current_affairs_edition_atomic'],
  ]);
});
