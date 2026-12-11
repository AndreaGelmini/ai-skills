import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, mkdir, writeFile, readFile, readdir, symlink, chmod } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { init,check } from '../dist/workspace.js';
import { setup } from '../dist/setup.js';
import { KnowledgeStore } from '../dist/knowledge.js';
import { asset } from '../dist/assets.js';
const cli = fileURLToPath(new URL('../dist/cli.js',import.meta.url));
const doc=(type,body=type+' body',more={})=>({domain:['objectives','platform','rubric','cadence'].includes(type)?'strategy':'profile',type,title:type,summary:type+' summary',status:'active',tags:[],body,provenance:'confirmed',...more});
const complete=()=>({documents:['identity','objectives','audience','voice','scope','platform'].map(x=>doc(x)),technical:{memory_enabled:false,startup_status:true}});
async function fixture(t,ready=true){const root=await mkdtemp(join(tmpdir(),'cf04-'));t.after(()=>rm(root,{recursive:true,force:true}));if(ready)await init(root);return root;}
const run=(root,args,input)=>spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8',input:input===undefined?undefined:JSON.stringify(input)});
const val=r=>{assert.equal(r.status,0,r.stdout+r.stderr);return JSON.parse(r.stdout);};
async function seed(root){await setup(root,'save',complete());return setup(root,'approve');}
test('schema 2 initialization is read-only on check and idempotent on init',async t=>{const r=await fixture(t,false);assert.equal((await check(r)).status,'incomplete');assert.deepEqual(await readdir(r),[]);assert.equal((await init(r)).created.length,3);const p=join(r,'.content-flow/settings.json');const original=await readFile(p);assert.equal(JSON.parse(original).schema_version,2);assert.deepEqual((await init(r)).created,[]);assert.deepEqual(await readFile(p),original);});
test('legacy schema 1 remains byte-identical across init/setup/assets/knowledge',async t=>{const r=await fixture(t);const p=join(r,'.content-flow/settings.json');await writeFile(p,'{"schema_version":1,"configuration":"approved","profile":{"identity":"legacy"}}\n');const before=await readFile(p);for(const args of [['init'],['check'],['setup','read'],['asset','folder'],['knowledge','reindex']])assert.equal(run(r,args).status,2);assert.deepEqual(await readFile(p),before);assert.deepEqual(await readdir(join(r,'.content-flow')),['settings.json']);});
test('invalid settings blocks init without overwriting',async t=>{const r=await fixture(t);const p=join(r,'.content-flow/settings.json');for(const raw of ['broken','{"schema_version":2,"configuration":"bad"}','{"schema_version":2,"configuration":"approved","active_manifest":"../bad"}']){await writeFile(p,raw);assert.equal((await init(r)).status,'error');assert.equal(await readFile(p,'utf8'),raw);}});
test('symlink and conflicting managed directory are rejected', {skip:process.platform==='win32'},async t=>{const r=await fixture(t,false),outside=await fixture(t,false);await symlink(outside,join(r,'.content-flow'),'dir');assert.equal((await init(r)).status,'error');assert.deepEqual(await readdir(outside),[]);await rm(join(r,'.content-flow'));await writeFile(join(r,'ideas'),'keep');assert.equal((await init(r)).status,'error');assert.equal(await readFile(join(r,'ideas'),'utf8'),'keep');});
test('missing workspace is not created; partial workspace is resumed',async t=>{const r=await fixture(t,false);assert.equal((await init(join(r,'absent'))).status,'error');await mkdir(join(r,'ideas'));assert.equal((await init(r)).created.length,2);});
test('nonwritable directory blocks initialization', {skip:process.platform==='win32'||process.getuid?.()===0},async t=>{const r=await fixture(t,false);await mkdir(join(r,'.content-flow'));await chmod(join(r,'.content-flow'),0o500);try{assert.equal((await init(r)).status,'error');}finally{await chmod(join(r,'.content-flow'),0o700);}});
test('partial candidate resumes with metadata only; missing and unanswered are distinct',async t=>{const r=await fixture(t);const s=await setup(r,'save',{documents:[doc('identity','A biography')],fields:{visual:'deferred'}});assert.equal(s.configuration,'pending');assert.equal(s.active_documents.length,0);assert.equal(s.states.visual,'deferred');assert.equal(s.states.examples,'unanswered');assert.equal(s.states.identity,'answered');assert.ok(s.missing.includes('voice'));assert.ok(!('body' in s.draft.documents[0]));const resumed=await setup(r,'read',undefined,true);assert.equal(resumed.draft.id,s.draft.id);assert.equal(resumed.draft.documents[0].body.trim(),'A biography');await assert.rejects(setup(r,'approve'),/Missing required/);});
test('memory frontier blocks thresholds until enabled; disabling preserves overrides',async t=>{const r=await fixture(t);const keys=['memory_support_threshold','memory_contrary_threshold'];assert.deepEqual((await setup(r,'read')).blocked_optional,keys);assert.deepEqual((await setup(r,'save',{technical:{memory_enabled:false}})).inapplicable_optional,keys);assert.deepEqual((await setup(r,'save',{technical:{memory_enabled:true}})).unaddressed_optional.filter(x=>keys.includes(x)),keys);await setup(r,'save',{technical:{memory_support_threshold:7}});await setup(r,'save',{technical:{memory_enabled:false}});assert.equal((await setup(r,'save',{technical:{memory_enabled:true}})).technical.memory_support_threshold,7);});
test('unconfirmed proposal blocks approval until explicitly confirmed',async t=>{const r=await fixture(t);const p=complete();p.documents[3].provenance='inferred';let s=await setup(r,'save',p);assert.deepEqual(s.unconfirmed,['voice']);await assert.rejects(setup(r,'approve'),/Unconfirmed documents: voice/);s=await setup(r,'save',{confirm:['voice']});assert.deepEqual(s.unconfirmed,[]);assert.equal((await setup(r,'approve')).configuration,'approved');});
test('manual draft edit invalidates confirmation fingerprint',async t=>{const r=await fixture(t);const s=await setup(r,'save',complete());const p=join(r,'.content-flow/knowledge/drafts',s.draft.id,'voice.md');await writeFile(p,(await readFile(p,'utf8')).replace('voice body','changed body'));assert.deepEqual((await setup(r,'read')).unconfirmed,['voice']);await assert.rejects(setup(r,'approve'),/Unconfirmed/);await setup(r,'save',{confirm:['voice']});await setup(r,'approve');assert.equal((await new KnowledgeStore(r).readDocument('voice')).body.trim(),'changed body');});
test('atomic setup promotion stores prose only in Markdown; defaults and optional decisions persist',async t=>{const r=await fixture(t);const p=complete();p.technical.memory_enabled=true;p.technical.memory_support_threshold=7;p.fields={visual:'declined'};await setup(r,'save',p);const a=await setup(r,'approve');assert.equal(a.configuration,'approved');assert.equal(a.draft,null);assert.deepEqual(a.missing,[]);assert.equal(a.states.visual,'declined');assert.equal(a.technical.memory_support_threshold,7);assert.equal(a.technical.memory_contrary_threshold,10);const settings=JSON.parse(await readFile(join(r,'.content-flow/settings.json'),'utf8'));assert.ok(!('profile' in settings));assert.ok(!('identity' in settings));assert.ok(settings.active_manifest);assert.ok(!JSON.stringify(settings).includes('voice body'));assert.equal((await new KnowledgeStore(r).readDocument('voice')).body.trim(),'voice body');const index=JSON.parse(await readFile(join(r,'.content-flow/knowledge/index.json'),'utf8'));assert.equal(index.generation,settings.active_manifest);assert.equal(index.documents.length,6);});
test('updates preserve prior profile, discard does not mutate active state',async t=>{const r=await fixture(t);await seed(r);const store=new KnowledgeStore(r);const before=await readFile(join(r,'.content-flow/settings.json'));await setup(r,'save',{documents:[doc('voice','new voice')],technical:{memory_enabled:true}});assert.equal((await store.readDocument('voice')).body.trim(),'voice body');assert.equal((await setup(r,'read')).active_technical.memory_enabled,false);await setup(r,'discard');assert.deepEqual(await readFile(join(r,'.content-flow/settings.json')),before);assert.equal((await setup(r,'read')).draft,null);});
test('withdraw tentative optional proposal; approve without it',async t=>{const r=await fixture(t);await seed(r);const s=await setup(r,'save',{documents:[doc('rubric','test',{provenance:'proposed'})]});await setup(r,'save',{withdraw:[s.unconfirmed[0]]});assert.deepEqual((await setup(r,'read')).unconfirmed,[]);await setup(r,'approve');assert.equal((await new KnowledgeStore(r).list({type:'rubric'})).total,0);});
test('archive requires confirmation and cannot remove required singleton or last platform',async t=>{const r=await fixture(t);await seed(r);let s=await setup(r,'save',{documents:[doc('rubric','weekly experiment',{status:'experimental'})]});const id=s.draft.documents[0].id;await setup(r,'approve');s=await setup(r,'save',{archive:[id]});assert.deepEqual(s.unconfirmed,[id]);await setup(r,'save',{confirm:[id]});await setup(r,'approve');const store=new KnowledgeStore(r);assert.equal((await store.list({type:'rubric'})).total,0);assert.equal((await store.readDocument(id,1)).meta.status,'experimental');await setup(r,'save',{archive:['voice']});await setup(r,'save',{confirm:['voice']});await assert.rejects(setup(r,'approve'),/Missing required fields: voice/);await setup(r,'discard');const platform=(await store.list({type:'platform'})).documents[0].id;await setup(r,'save',{archive:[platform]});await setup(r,'save',{confirm:[platform]});await assert.rejects(setup(r,'approve'),/Missing required fields: platforms/);});
test('invalid technical fields and provenance are rejected',async t=>{const r=await fixture(t);for(const p of [{technical:{memory_enabled:'true'}},{technical:{memory_support_threshold:0}},{technical:{credentials:'secret'}},{fields:{identity:'declined'}},{documents:[{...doc('voice'),provenance:'guessed'}]}])await assert.rejects(setup(r,'save',p));assert.equal((await setup(r,'read')).draft,null);});
test('assets reuse byte-identical managed copies, inbox can be discovered without vision',async t=>{const r=await fixture(t);const folder=await asset(r,'folder');const p=join(r,folder.path,'avatar.png');const bytes=Buffer.from([1,2,3,4]);await writeFile(p,bytes);const a=await asset(r,'import',p),b=await asset(r,'import',p);assert.equal(a.path,b.path);assert.equal(b.deduplicated,true);assert.equal(a.sha256,b.sha256);assert.deepEqual(await readFile(join(r,a.path)),bytes);assert.deepEqual(await readFile(p),bytes);const list=await asset(r,'list');assert.equal(list.files.length,2);assert.equal(list.files.filter(x=>x.imported).length,1);await setup(r,'save',{...complete(),documents:[...complete().documents,doc('visual-identity','Avatar brief',{assets:[a.path]})]});await setup(r,'approve');assert.equal((await new KnowledgeStore(r).list({type:'visual-identity'})).documents[0].assets[0],a.path);});
test('missing referenced asset prevents approval; symlink asset directory refused', {skip:process.platform==='win32'},async t=>{const r=await fixture(t);await asset(r,'folder');const p=join(r,'avatar.png');await writeFile(p,'image');const a=await asset(r,'import',p);await rm(join(r,a.path));await setup(r,'save',{...complete(),documents:[...complete().documents,doc('visual-identity','Avatar',{assets:[a.path]})]});await assert.rejects(setup(r,'approve'));assert.equal((await setup(r,'read')).configuration,'pending');await rm(join(r,'.content-flow/assets'),{recursive:true});await symlink(r,join(r,'.content-flow/assets'),'dir');await assert.rejects(asset(r,'folder'),/Invalid asset directory/);});
test('public CLI version, setup, list/search/read, save/archive/approve',async t=>{const r=await fixture(t,false);assert.equal(run(r,['--version']).stdout.trim(),'0.4.5');assert.equal(run(r,['check']).status,1);val(run(r,['init']));val(run(r,['setup','save'],complete()));assert.equal(val(run(r,['knowledge','list'])).total,0);val(run(r,['setup','approve']));assert.equal(val(run(r,['knowledge','search','--query','VOICE','--domain','profile'])).total,1);assert.equal(val(run(r,['knowledge','read','voice','identity'])).documents.length,2);const staged=val(run(r,['knowledge','save'],doc('rubric','test content')));const id=staged.changed.documents[0].id;val(run(r,['knowledge','approve']));val(run(r,['knowledge','archive',id]));assert.equal(run(r,['knowledge','approve']).status,2);val(run(r,['setup','save'],{confirm:[id]}));val(run(r,['knowledge','approve']));assert.equal(val(run(r,['knowledge','read',id,'--version-number','1'])).documents[0].meta.version,1);assert.equal(val(run(r,['knowledge','list','--type','rubric'])).total,0);val(run(r,['knowledge','reindex']));});

test('communication inspirations are optional; unknown, deferred and declined stay distinct',async t=>{
  const r=await fixture(t);let s=await setup(r,'read');
  assert.equal(s.states.inspirations,'unanswered');assert.ok(s.unaddressed_optional.includes('inspirations'));assert.ok(!s.required.includes('inspirations'));
  s=await setup(r,'save',{...complete(),fields:{inspirations:'deferred'}});
  assert.equal(s.states.inspirations,'deferred');assert.equal(s.states.examples,'unanswered');
  s=await setup(r,'approve');assert.equal(s.states.inspirations,'deferred');assert.deepEqual(s.missing,[]);
  await setup(r,'save',{fields:{inspirations:'declined'}});
  s=await setup(r,'approve');assert.equal(s.states.inspirations,'declined');assert.equal(s.states.examples,'unanswered');
});
test('inspirations have independent identity, provenance, discovery and lifecycle',async t=>{
  const r=await fixture(t);await seed(r);const store=new KnowledgeStore(r);
  const a=doc('inspiration','Admire clear explanations of failure',{title:'Creator A',provenance:'inferred',tags:['clarity']});
  const b=doc('inspiration','Admire practical demonstrations',{title:'Creator B'});
  let s=await setup(r,'save',{documents:[a,b,doc('example','Authentic author sample')]});
  const ids=s.draft.documents.filter(d=>d.type==='inspiration').map(d=>d.id);
  assert.equal(ids.length,2);assert.notEqual(ids[0],ids[1]);assert.equal(s.states.inspirations,'answered');
  assert.equal(s.states.examples,'answered');assert.equal(s.unconfirmed.length,1);
  assert.equal((await store.list({type:'inspiration'})).total,0);
  await assert.rejects(setup(r,'approve'),/Unconfirmed documents/);
  const inferred=s.unconfirmed[0];await setup(r,'save',{confirm:[inferred]});await setup(r,'approve');
  assert.equal(val(run(r,['knowledge','list','--type','inspiration'])).total,2);
  assert.equal(val(run(r,['knowledge','search','--type','inspiration','--query','failure'])).total,1);
  assert.equal((await store.list({type:'example'})).total,1);
  assert.equal((await store.readDocument('voice')).body.trim(),'voice body');
  await setup(r,'save',{archive:[inferred]});await setup(r,'save',{confirm:[inferred]});await setup(r,'approve');
  assert.equal((await store.list({type:'inspiration'})).total,1);
  assert.equal((await store.readDocument(inferred,1)).meta.title,'Creator A');
  const remaining=ids.find(id=>id!==inferred);
  await setup(r,'save',{archive:[remaining]});await setup(r,'save',{confirm:[remaining]});s=await setup(r,'approve');
  assert.equal(s.states.inspirations,'unanswered');assert.equal(s.states.examples,'answered');
});

test('compact writes report affected IDs, preserve full read and never require jq',async t=>{
  const r=await fixture(t);const s=val(run(r,['setup','save'],complete()));
  assert.equal(s.changed.documents.length,6);assert.ok(!('draft' in s));assert.ok(!('active_documents' in s));assert.deepEqual(s.missing,[]);
  const full=val(run(r,['setup','save','--full'],{technical:{startup_status:false}}));
  assert.equal(full.draft.documents.length,6);assert.deepEqual(full.changed.technical,['startup_status']);
  const pick=val(run(r,['setup','read','--select','technical.startup_status,states.voice,missing,technical.absent']));
  assert.equal(pick['technical.startup_status'],false);assert.equal(pick['states.voice'],'answered');assert.deepEqual(pick.unavailable,['technical.absent']);
  assert.equal(run(r,['setup','save','--select','technical'],{technical:{startup_status:true}}).status,2);
  assert.equal((await setup(r,'read')).technical.startup_status,false);
  const approved=val(run(r,['setup','approve']));assert.equal(approved.changed.approved.length,6);
  assert.ok(JSON.stringify(s).length<JSON.stringify(full).length);
  assert.equal(val(run(r,['knowledge','reindex'])).total,6);
});
test('optional execution profiles and review policy persist only on approval; review clock is independent',async t=>{
  const r=await fixture(t);await seed(r);const initial=JSON.parse(await readFile(join(r,'.content-flow/settings.json'),'utf8'));
  const preferences={profile_evolution:{mode:'mixed',review_interval_days:7},delegation:{enabled:true,profiles:{light:{model:'opencode/big-pickle'},balanced:{model:'gpt-test',reasoning_effort:'low'}},fallback:'ask'}};
  await setup(r,'save',{technical:preferences});assert.equal((await setup(r,'read')).active_technical.delegation,undefined);
  assert.equal(run(r,['review','complete']).status,2);
  await setup(r,'approve');const settings=JSON.parse(await readFile(join(r,'.content-flow/settings.json'),'utf8'));
  assert.equal(settings.last_reviewed_at,initial.last_reviewed_at);assert.deepEqual(settings.delegation,preferences.delegation);
  const status=val(run(r,['review','status']));assert.equal(status.editorial_review.due,false);assert.equal(Date.parse(status.editorial_review.next_review_at)-Date.parse(settings.last_reviewed_at),7*86400000);
  const manifest=settings.active_manifest;const completed=val(run(r,['review','complete']));assert.equal(completed.editorial_review.due,false);
  assert.equal(JSON.parse(await readFile(join(r,'.content-flow/settings.json'),'utf8')).active_manifest,manifest);
  for(const technical of [{profile_evolution:{mode:'invalid',review_interval_days:7}},{profile_evolution:{mode:'mixed',review_interval_days:0}},{delegation:{enabled:true,profiles:{light:{model:'foo#low'}},fallback:'ask'}},{delegation:{enabled:true,profiles:{deep:{model:'foo',api_key:'secret'}},fallback:'ask'}}])await assert.rejects(setup(r,'save',{technical}));
  assert.equal((await setup(r,'read')).draft,null);
});
test('legacy schema 2 approved workspace without review timestamp remains usable',async t=>{
  const r=await fixture(t);await seed(r);const p=join(r,'.content-flow/settings.json');const s=JSON.parse(await readFile(p,'utf8'));delete s.last_reviewed_at;await writeFile(p,JSON.stringify(s));
  assert.equal(val(run(r,['review','status'])).editorial_review.enabled,false);
  await setup(r,'save',{technical:{profile_evolution:{mode:'review',review_interval_days:7}}});await setup(r,'approve');
  assert.equal(val(run(r,['review','status'])).editorial_review.due,true);
  assert.equal(val(run(r,['review','complete'])).editorial_review.due,false);
});
test('different bytes or same name are not mistaken for duplicate assets',async t=>{
  const r=await fixture(t);const p=join(r,'avatar.png');await writeFile(p,'first');const a=await asset(r,'import',p);
  await writeFile(p,'other');const b=await asset(r,'import',p);assert.notEqual(a.path,b.path);assert.equal(b.deduplicated,false);
  const copy=join(r,'renamed.png');await writeFile(copy,'first');assert.equal((await asset(r,'import',copy)).path,a.path);
  assert.equal((await readFile(join(r,a.path),'utf8')),'first');
});

test('CLI init and explicit reference sync preserve an approved workspace',async t=>{
  const r=await fixture(t);await seed(r);
  const settings=await readFile(join(r,'.content-flow/settings.json'));
  const referenceDir=join(r,'.content-flow/references/skills');
  const names=['cli-reference.md','skill-catalog.md'];
  const first=val(run(r,['init']));
  assert.ok(first.created.includes('.content-flow/references/skills/cli-reference.md'));
  for(const name of names)assert.deepEqual(await readFile(join(referenceDir,name)),await readFile(new URL('../dist/references/'+name,import.meta.url)));
  await writeFile(join(referenceDir,'cli-reference.md'),'local edit');
  await writeFile(join(referenceDir,'custom.md'),'keep');
  const again=val(run(r,['init']));assert.deepEqual(again.created,[]);assert.ok(again.warnings.some(w=>w.path==='.content-flow/references/skills/cli-reference.md'));
  assert.equal(await readFile(join(referenceDir,'cli-reference.md'),'utf8'),'local edit');
  const sync=val(run(r,['references','sync']));assert.deepEqual(sync.updated,['.content-flow/references/skills/cli-reference.md']);
  assert.deepEqual(sync.unchanged,['.content-flow/references/skills/skill-catalog.md']);
  assert.equal(await readFile(join(referenceDir,'custom.md'),'utf8'),'keep');
  assert.deepEqual(await readFile(join(r,'.content-flow/settings.json')),settings);
  assert.equal((await new KnowledgeStore(r).readDocument('voice')).body.trim(),'voice body');
  assert.deepEqual(val(run(r,['references','sync'])).updated,[]);
  assert.match(run(r,['--help']).stdout,/references sync/);
});
