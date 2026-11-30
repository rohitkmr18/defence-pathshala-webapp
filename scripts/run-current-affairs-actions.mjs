import { execFile } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';

const targets = {
  staging: 'https://pxfstrzceyxnweeaydvz.supabase.co',
  production: 'https://afhwegrxnvgsqbqadvwr.supabase.co',
};

export async function runScheduledEditorial(env, execute = promisify(execFile), now = Date.now()) {
  const target = targets[env.CA_EDITORIAL_TARGET];
  if (!target || env.NEXT_PUBLIC_SUPABASE_URL !== target || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Editorial environment is not configured for the selected database');
  }
  // Freeze the edition across retries. Before today's cutoff, resume yesterday.
  const date = env.CA_EDITORIAL_DATE || new Date(now - 210 * 60000).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Invalid edition date');
  const manifest = JSON.parse(env.CA_EDITORIAL_ADAPTERS_JSON || 'null');
  if (!manifest || !Array.isArray(manifest.feeds) || !Array.isArray(manifest.primaryHosts)
      || !manifest.verify || !manifest.assemble) throw new Error('Editorial adapters are not configured');
  const directory = await mkdtemp(join(tmpdir(), 'dp-editorial-'));
  const file = join(directory, 'adapters.json');
  try {
    await writeFile(file, JSON.stringify(manifest), { mode: 0o600 });
    const { CA_EDITORIAL_ADAPTERS_JSON: unused, ...childEnv } = env;
    void unused;
    // Capture both streams. Only validated reference metadata may reach public logs.
    const result = await execute(process.execPath, ['scripts/run-current-affairs-editorial.mjs', date, file], {
      env: { ...childEnv, DP_EDITORIAL_METADATA_ONLY: '1' }, maxBuffer: 512000, timeout: 25 * 60000,
    });
    const output = JSON.parse(result.stdout);
    if (!/^[a-f0-9]{64}$/.test(output.sha256) || output.draftId !== `${date}-${output.sha256}`) {
      throw new Error('Invalid stored draft reference');
    }
    return { draftId: output.draftId, sha256: output.sha256 };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { console.log(JSON.stringify(await runScheduledEditorial(process.env))); }
  catch { console.error('Editorial run did not complete; inspect private database stage history and retry the same edition date.'); process.exitCode = 1; }
}
