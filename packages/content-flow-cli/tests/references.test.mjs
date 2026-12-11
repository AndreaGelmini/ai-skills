import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { initializeWorkspace, syncReferences } from '../dist/references.js';
import { init,check } from '../dist/workspace.js';
async function fixture(t){const root=await mkdtemp(join(tmpdir(),'cf044-'));t.after(()=>rm(root,{recursive:true,force:true}));return root;}
const names=['cli-reference.md','skill-catalog.md'];
test('fresh initialization copies both bundled canonical references; check is read-only',async t=>{
  const r=await fixture(t);
  assert.equal((await check(r)).status,'incomplete');assert.deepEqual(await readdir(r),[]);
  assert.equal((await syncReferences(r)).status,'incomplete');assert.deepEqual(await readdir(r),[]);
  const a=await initializeWorkspace(r);assert.equal(a.status,'ok');assert.equal(a.created.length,7);
  for(const name of names){
    const bundled=await readFile(new URL('../dist/references/'+name,import.meta.url));
    assert.deepEqual(await readFile(join(r,'.content-flow/references/skills',name)),bundled);
    // Source checkout: prove the build copies canonical files byte-for-byte.
    assert.deepEqual(bundled,await readFile(new URL('../../../skills/references/'+name,import.meta.url)));
  }
  assert.deepEqual((await initializeWorkspace(r)).created,[]);
});
test('existing workspace refresh is limited to distributed references',async t=>{
  const r=await fixture(t);await init(r);const p=join(r,'.content-flow/settings.json'),before=await readFile(p);
  await mkdir(join(r,'.content-flow/references/skills'),{recursive:true});
  await writeFile(join(r,'.content-flow/references/skills/cli-reference.md'),'edited');
  await writeFile(join(r,'.content-flow/references/skills/extra.md'),'keep');
  const a=await initializeWorkspace(r);assert.equal(a.status,'ok');assert.deepEqual(a.created,['.content-flow/references/skills/skill-catalog.md']);
  assert.equal(await readFile(join(r,'.content-flow/references/skills/cli-reference.md'),'utf8'),'edited');
  assert.equal(a.warnings.length,1);
  const b=await syncReferences(r);assert.equal(b.status,'ok');assert.deepEqual(b.updated,['.content-flow/references/skills/cli-reference.md']);
  assert.equal(await readFile(join(r,'.content-flow/references/skills/extra.md'),'utf8'),'keep');
  assert.deepEqual(await readFile(p),before);assert.deepEqual((await syncReferences(r)).updated,[]);
});
test('legacy workspace is rejected without creating references',async t=>{
  const r=await fixture(t);await init(r);const p=join(r,'.content-flow/settings.json');
  const legacy='{"schema_version":1,"configuration":"approved"}';await writeFile(p,legacy);
  assert.equal((await initializeWorkspace(r)).status,'error');assert.equal((await syncReferences(r)).status,'error');
  assert.equal(await readFile(p,'utf8'),legacy);assert.ok(!(await readdir(join(r,'.content-flow'))).includes('references'));
});
test('conflicting reference path is rejected before replacing another file',async t=>{
  const r=await fixture(t);await init(r);await mkdir(join(r,'.content-flow/references/skills/skill-catalog.md'),{recursive:true});
  const p=join(r,'.content-flow/references/skills/cli-reference.md');await writeFile(p,'preserve');
  assert.equal((await syncReferences(r)).status,'error');assert.equal(await readFile(p,'utf8'),'preserve');
});
test('symlinked reference directories and files are rejected', {skip:process.platform==='win32'},async t=>{
  const r=await fixture(t),outside=await fixture(t);await init(r);
  await symlink(outside,join(r,'.content-flow/references'),'dir');assert.equal((await syncReferences(r)).status,'error');assert.deepEqual(await readdir(outside),[]);
  await rm(join(r,'.content-flow/references'));await mkdir(join(r,'.content-flow/references/skills'),{recursive:true});
  const p=join(outside,'original');await writeFile(p,'keep');await symlink(p,join(r,'.content-flow/references/skills/cli-reference.md'));
  assert.equal((await syncReferences(r)).status,'error');assert.equal(await readFile(p,'utf8'),'keep');
});
