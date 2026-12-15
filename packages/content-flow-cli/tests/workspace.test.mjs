import { test } from 'node:test';
import { tempWorkspace } from './test-utils.mjs';
import assert from 'node:assert/strict';
import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { init } from '../dist/workspace.js';
test('reinitialization never overwrites unrelated files or existing ideas',async t=>{const root=await tempWorkspace(t,'cf-workspace-');await init(root);await writeFile(join(root,'ideas','existing.md'),'keep');await writeFile(join(root,'other.txt'),'other');const before=await readFile(join(root,'.content-flow/settings.json'));assert.deepEqual((await init(root)).created,[]);assert.deepEqual(await readFile(join(root,'.content-flow/settings.json')),before);assert.equal(await readFile(join(root,'ideas/existing.md'),'utf8'),'keep');assert.equal(await readFile(join(root,'other.txt'),'utf8'),'other');});
