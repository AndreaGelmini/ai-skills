import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, writeFile, readFile, readdir, lstat, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { migrate } from '../dist/migration.js';
import { check } from '../dist/workspace.js';
import { initializeWorkspace } from '../dist/references.js';
import { KnowledgeStore } from '../dist/knowledge.js';
import { setup } from '../dist/setup.js';
import { asset } from '../dist/assets.js';

const cli=fileURLToPath(new URL('../dist/cli.js',import.meta.url));
const sha=raw=>createHash('sha256').update(raw).digest('hex');
const json=v=>JSON.stringify(v,null,2)+'\n';
const now='2026-12-01T10:00:00.000Z';
const oldAsset='.content/assets/11111111-1111-4111-8111-111111111111/avatar.png';
const newAsset=oldAsset.replace('.content/','.content-flow/');
const raw=d=>'---\n'+json(d.meta)+'---\n'+d.body;
const doc=(id,type=id,version=1,body=id+' body\n',assets)=>({
  meta:{schema_version:1,id,domain:['objectives','platform'].includes(type)?'strategy':'profile',type,title:id,summary:id+' summary',version,status:'active',tags:[],created_at:now,updated_at:now,...(assets?{assets}:{})},body
});
async function put(root,path,data){const p=join(root,path);await mkdir(dirname(p),{recursive:true});await writeFile(p,data);}
async function fixture(t){
  const root=await mkdtemp(join(tmpdir(),'cf045-'));t.after(()=>rm(root,{recursive:true,force:true}));
  await put(root,'ideas/existing.md','idea');
  await put(root,oldAsset,Buffer.from([1,2,3,4]));
  await put(root,'skills/references/cli-reference.md','legacy reference');
  const docs=[doc('identity'),doc('objectives'),doc('audience'),doc('voice'),doc('scope'),doc('platform-a','platform'),doc('visual-a','visual-identity',1,'visual v1\n',[oldAsset])];
  async function revision(d){const m=d.meta,path='.content/knowledge/'+m.domain+'/'+m.id+'/v'+m.version+'.md';await put(root,path,raw(d));return {id:m.id,domain:m.domain,version:m.version,path,sha256:sha(raw(d))};}
  const entries=await Promise.all(docs.map(revision));
  await put(root,'.content/knowledge/manifests/generation-one.json',json({generation:'generation-one',parent:null,draft_id:'first-draft',entries}));
  const second=await revision(doc('visual-a','visual-identity',2,'visual v2\n',[oldAsset]));
  await put(root,'.content/knowledge/manifests/generation-two.json',json({generation:'generation-two',parent:'generation-one',draft_id:'second-draft',entries:entries.map(e=>e.id===second.id?second:e)}));
  const technical={memory_enabled:false,startup_status:true,language:'it',timezone:'Europe/Rome',delegation:{enabled:true,profiles:{balanced:{model:'openai/test',reasoning_effort:'low'}},fallback:'ask'}};
  await put(root,'.content/settings.json',json({schema_version:2,configuration:'approved',active_manifest:'generation-two',publishing_mode:'manual',field_states:{},last_reviewed_at:now,...technical}));
  const candidates=[doc('visual-a','visual-identity',3,'candidate visual\n',[oldAsset]),doc('voice','voice',2,'candidate voice\n'),doc('identity','identity',2,'candidate identity\n')];
  for(const d of candidates)await put(root,'.content/knowledge/drafts/current-draft/'+d.meta.id+'.md',raw(d));
  await put(root,'.content/knowledge/drafts/current-draft/draft.json',json({id:'current-draft',base:'generation-two',documents:candidates.map(d=>d.meta.id)}));
  const marks=Object.fromEntries(candidates.map(d=>[d.meta.id,{provenance:'confirmed',fingerprint:sha(JSON.stringify(d))}]));
  // Simulate a manual edit that must remain unconfirmed after migration.
  await put(root,'.content/knowledge/drafts/current-draft/identity.md',raw({...candidates[2],body:'manually edited identity\n'}));
  await put(root,'.content/setup-draft.json',json({draft_id:'current-draft',technical,fields:{},marks}));
  await put(root,'.content/knowledge/index.json','{"stale":true}\n');
  return root;
}
async function snapshot(root){
 const out={};
 async function walk(rel){const p=join(root,rel);for(const n of (await readdir(p)).sort()){const child=rel?rel+'/'+n:n;const s=await lstat(join(root,child));if(s.isDirectory())await walk(child);else out[child]=sha(await readFile(join(root,child)));}}
 await walk('');return out;
}
test('legacy migration preserves history, assets, preferences, draft and original bytes',async t=>{
 const r=await fixture(t),before=await snapshot(join(r,'.content'));
 assert.equal((await check(r)).status,'error');assert.equal((await initializeWorkspace(r)).status,'error');
 const run=spawnSync(process.execPath,[cli,'migrate'],{cwd:r,encoding:'utf8'});assert.equal(run.status,0,run.stdout+run.stderr);
 const result=JSON.parse(run.stdout);assert.equal(result.status,'ok');assert.equal(result.manifests,2);assert.equal(result.revisions,8);assert.deepEqual(result.unconfirmed,['identity']);
 assert.deepEqual(await snapshot(join(r,'.content')),before);
 assert.equal((await check(r)).status,'ok');const store=new KnowledgeStore(r);
 assert.equal((await store.readDocument('visual-a',1)).body,'visual v1\n');
 assert.equal((await store.readDocument('visual-a')).meta.version,2);
 assert.deepEqual((await store.readDocument('visual-a')).meta.assets,[newAsset]);
 assert.deepEqual(await readFile(join(r,newAsset)),Buffer.from([1,2,3,4]));
 assert.equal((await asset(r,'list')).files[0].path,newAsset);
 const state=await setup(r,'read',undefined,true);
 assert.equal(state.active_manifest,'generation-two');assert.equal(state.draft.id,'current-draft');assert.deepEqual(state.unconfirmed,['identity']);
 assert.equal(state.draft.documents.find(d=>d.id==='visual-a').provenance,'confirmed');
 assert.equal(state.active_technical.delegation.profiles.balanced.reasoning_effort,'low');
 assert.equal((await store.readSettings()).last_reviewed_at,now);
 assert.equal(await readFile(join(r,'ideas/existing.md'),'utf8'),'idea');
 assert.equal(await readFile(join(r,'skills/references/cli-reference.md'),'utf8'),'legacy reference');
 for(const name of ['cli-reference.md','skill-catalog.md'])assert.deepEqual(await readFile(join(r,'.content-flow/references/skills',name)),await readFile(new URL('../dist/references/'+name,import.meta.url)));
 const after=await snapshot(join(r,'.content-flow'));assert.equal((await migrate(r)).status,'error');assert.deepEqual(await snapshot(join(r,'.content-flow')),after);
 await assert.rejects(setup(r,'approve'),/Unconfirmed/);await setup(r,'save',{confirm:['identity']});await setup(r,'approve');
 assert.equal((await store.readDocument('visual-a')).meta.version,3);assert.equal((await store.readDocument('visual-a',1)).meta.version,1);
 assert.deepEqual(await snapshot(join(r,'.content')),before);
});
test('migration rejects tampered historical bytes without publishing destination',async t=>{
 const r=await fixture(t);const p=join(r,'.content/knowledge/profile/visual-a/v1.md');await writeFile(p,(await readFile(p,'utf8')).replace('visual v1','tampered'));
 const before=await snapshot(join(r,'.content'));const result=await migrate(r);
 assert.equal(result.status,'error');assert.match(result.errors[0].message,/integrity conflict/);
 assert.deepEqual(await snapshot(join(r,'.content')),before);assert.ok(!(await readdir(r)).some(n=>n.startsWith('.content-flow')));
});
test('migration refuses legacy schema 1 and existing destination',async t=>{
 const r=await fixture(t);const p=join(r,'.content/settings.json');const old=await readFile(p);await writeFile(p,'{"schema_version":1}');
 assert.equal((await migrate(r)).status,'error');assert.equal(await readFile(p,'utf8'),'{"schema_version":1}');
 await writeFile(p,old);await mkdir(join(r,'.content-flow'));await put(r,'.content-flow/unrelated','keep');
 assert.equal((await migrate(r)).status,'error');assert.equal((await check(r)).status,'error');assert.equal((await initializeWorkspace(r)).status,'error');assert.equal(await readFile(join(r,'.content-flow/unrelated'),'utf8'),'keep');
});
test('migration rejects existing legacy writer lock and does not remove it',async t=>{
 const r=await fixture(t);const lock=join(r,'.content/knowledge/.lock');await mkdir(lock);
 assert.equal((await migrate(r)).status,'error');assert.ok((await lstat(lock)).isDirectory());assert.ok(!(await readdir(r)).includes('.content-flow'));
});
test('migration rejects symlinked legacy entries and missing approved assets', {skip:process.platform==='win32'},async t=>{
 const r=await fixture(t);await rm(join(r,oldAsset));const result=await migrate(r);assert.equal(result.status,'error');assert.ok(!(await readdir(r)).includes('.content-flow'));
 await symlink(join(r,'ideas/existing.md'),join(r,oldAsset));assert.equal((await migrate(r)).status,'error');assert.ok((await lstat(join(r,oldAsset))).isSymbolicLink());
});
test('pending schema 2 workspace can be relocated without approving it',async t=>{
 const r=await mkdtemp(join(tmpdir(),'cf045-pending-'));t.after(()=>rm(r,{recursive:true,force:true}));
 await mkdir(join(r,'ideas'));await put(r,'.content/settings.json',json({schema_version:2,configuration:'pending',active_manifest:null,publishing_mode:'manual'}));
 const result=await migrate(r);assert.equal(result.status,'ok');assert.equal(result.configuration,'pending');assert.equal(result.manifests,0);
 assert.equal((await setup(r,'read')).configuration,'pending');assert.equal((await check(r)).status,'ok');
});
