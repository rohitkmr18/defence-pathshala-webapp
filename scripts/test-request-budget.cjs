const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const createLoader = require('./test-support/load-ts.cjs');

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? files(full) : /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

test('every link goes through AppLink, so on-screen links load nothing ahead', () => {
  const direct = files('frontend/src').filter((file) => !file.endsWith(path.join('common', 'AppLink.tsx'))
    && /from ["']next\/link["']/.test(fs.readFileSync(file, 'utf8')));
  assert.deepEqual(direct, []);
});

test('AppLink loads ahead only on hover or touch, and an explicit prefetch wins', () => {
  let state;
  const react = { useState: (initial) => [state ?? initial, (next) => { state = next; }] };
  const jsx = (type, props) => ({ type, props });
  // 'next/link' is loaded as a stub here, so ask for the AppLink file itself.
  const AppLink = createLoader({ react, 'react/jsx-runtime': { jsx, jsxs: jsx }, 'next/link': 'a' })(
    'frontend/src/components/common/AppLink.tsx').default;
  for (const event of ['onMouseEnter', 'onTouchStart']) {
    state = undefined;
    const seen = [];
    const props = { href: '/library', children: 'Library', [event]: () => seen.push(event) };
    const first = AppLink(props);
    assert.equal(first.props.href, '/library');
    assert.equal(first.props.prefetch, false);
    first.props[event]({});
    assert.deepEqual(seen, [event]);
    assert.equal(AppLink(props).props.prefetch, null);
  }
  assert.equal(AppLink({ href: '/', prefetch: false }).props.prefetch, false);
});

test('navigation labels share one profile read per learner until the profile is saved', async () => {
  let reads = 0;
  let fail = false;
  const load = createLoader({}, { fetch: async (_url, init) => {
    if (init.method !== 'PATCH') reads++;
    return { ok: !fail, json: async () => ({ full_name: 'Fixture' }) };
  } });
  const { getProfile, getSharedProfile, updateProfile } = load('frontend/src/lib/profile.ts');
  await Promise.all([getSharedProfile('a'), getSharedProfile('a'), getSharedProfile('a')]);
  assert.equal(reads, 1);
  await getSharedProfile('b');
  assert.equal(reads, 2, 'another account never sees the first one');
  await updateProfile({ full_name: 'New' });
  await getSharedProfile('b');
  assert.equal(reads, 3);
  await getProfile();
  assert.equal(reads, 4, 'editors always read fresh');
  fail = true;
  await assert.rejects(getSharedProfile('c'));
  fail = false;
  await getSharedProfile('c');
  assert.equal(reads, 6, 'a failed read is not kept');
});

test('Vercel skips a build only when the app itself is unchanged', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dp-ignore-'));
  const run = (command, args, cwd, env = {}) => spawnSync(command, args, { cwd, encoding: 'utf8',
    env: { PATH: process.env.PATH, HOME: root, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t.invalid',
      GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t.invalid', ...env } });
  const repo = path.join(root, 'repo');
  const git = (...args) => {
    const result = run('git', args, repo);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  const write = (name, text) => {
    fs.mkdirSync(path.dirname(path.join(repo, name)), { recursive: true });
    fs.writeFileSync(path.join(repo, name), text);
    git('add', '-A'); git('commit', '-qm', name);
    return git('rev-parse', 'HEAD');
  };
  const builds = (app, env) => run('bash', [path.resolve('scripts/vercel-ignore-build.sh')], path.join(repo, app), env).status === 1;
  const feature = { VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'feature' };
  try {
    fs.mkdirSync(repo);
    git('init', '-q', '-b', 'main');
    write('backend/app.py', '1');
    const base = write('frontend/page.tsx', '1');
    git('clone', '-q', '--bare', repo, path.join(root, 'origin.git'));
    git('remote', 'add', 'origin', path.join(root, 'origin.git'));
    git('checkout', '-qb', 'feature');
    const page = write('frontend/page.tsx', '2');
    // First push of a branch: the changed app builds, the untouched one does not.
    assert.equal(builds('frontend', feature), true);
    assert.equal(builds('backend', feature), false);
    // Without a usable origin the public address is used instead.
    git('remote', 'remove', 'origin');
    assert.equal(builds('backend', { ...feature, DP_IGNORE_REMOTE: path.join(root, 'origin.git') }), false);
    // Production is never skipped by the comparison with main.
    assert.equal(builds('backend', { VERCEL_ENV: 'production', VERCEL_GIT_COMMIT_REF: 'main' }), true);
    assert.equal(builds('backend', {}), true);
    // Later pushes: tests and notes alone do not build, app code does.
    write('frontend/src/__tests__/a.test.mjs', '1');
    write('frontend/README.md', '1');
    assert.equal(builds('frontend', { ...feature, VERCEL_GIT_PREVIOUS_SHA: page }), false);
    assert.equal(builds('frontend', { ...feature, VERCEL_GIT_PREVIOUS_SHA: base }), true);
    // Nothing to compare with: build.
    assert.equal(builds('backend', { ...feature, DP_IGNORE_REMOTE: path.join(root, 'missing.git') }), true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
