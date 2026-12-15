import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));

export async function tempWorkspace(t, prefix = 'cf-test-') {
  const root = await mkdtemp(join(tmpdir(), prefix));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

// Exercise both supported workspace-selection paths without using a global CLI.
export function runCli(root, args, input, { explicitWorkspace = false } = {}) {
  const argv = explicitWorkspace ? ['--workspace', root, ...args] : args;
  const result = spawnSync(process.execPath, [cli, ...argv], {
    ...(explicitWorkspace ? {} : { cwd: root }),
    encoding: 'utf8',
    input: input === undefined ? undefined : JSON.stringify(input),
  });
  assert.ifError(result.error);
  return result;
}

export function parseCli(result, expectedCode = 0) {
  assert.equal(result.status, expectedCode, `${result.stderr}\n${result.stdout}`);
  return JSON.parse(result.stdout);
}

export function callCli(root, args, input, expectedCode = 0, options) {
  return parseCli(runCli(root, args, input, options), expectedCode);
}
