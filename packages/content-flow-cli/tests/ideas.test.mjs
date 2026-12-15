import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const cli = fileURLToPath(new URL('../dist/cli.js',import.meta.url));
function call(root,args,input,code=0) {
  const r=spawnSync(process.execPath,[cli,'--workspace',root,...args],{encoding:'utf8',input:input===undefined?undefined:JSON.stringify(input)});
  assert.equal(r.status,code,r.stderr+'\n'+r.stdout); return JSON.parse(r.stdout);
}
async function fixture(t) { const root=await mkdtemp(join(tmpdir(),'cf-idea-'));t.after(()=>rm(root,{recursive:true,force:true}));call(root,['init']);return root; }
const create=(r,title=null,origin=title??'A new idea')=>call(r,['idea','create'],{title,origin,summary:title??'',tags:['trial']});
const read=(r,id)=>call(r,['idea','read',id]);
const save=(r,a,patch)=>call(r,['idea','save',a.idea.id],{expected_token:a.token,...patch});
const approve=(r,a)=>call(r,['idea','approve',a.idea.id,'--expected-token',a.token]);
const state=(r,a,action)=>call(r,['idea',action,a.idea.id,'--expected-token',a.token]);
const restore=(r,a,version)=>call(r,['idea','restore',a.idea.id,'--version-number',String(version),'--expected-token',a.token]);

test('capture from zero, metadata-only discovery, exact ID, ambiguity and pagination',async t=>{
  const r=await fixture(t);const a=create(r,'Cani bianchi','Original\nprivate context'),b=create(r,'Cani da assistenza'),c=create(r,'Il significato del colore bianco');
  assert.equal(a.idea.id,'idea-0001');assert.equal(b.idea.id,'idea-0002');assert.equal(c.idea.id,'idea-0003');assert.equal(a.idea.status,'raw');
  assert.equal(read(r,'001').brief,null);assert.equal(read(r,'idea-001').origin,'Original\nprivate context');
  assert.equal(call(r,['idea','read','999'],undefined,2).status,'error');
  const matches=call(r,['idea','search','--query','cani']);assert.deepEqual(matches.ideas.map(x=>x.id),[a.idea.id,b.idea.id]);assert.ok(!JSON.stringify(matches).includes('private context'));
  assert.equal(call(r,['idea','search','--query','CANI BIANCHI']).ideas[0].match,'exact-title');
  assert.equal(call(r,['idea','search','--query','001']).ideas[0].match,'id');
  assert.equal(call(r,['idea','search','--query','999'],undefined,2).status,'error');
  assert.equal(call(r,['idea','search','--query','no match']).total,0);
  const page=call(r,['idea','list','--limit','1','--offset','1','--tag','trial']);assert.equal(page.total,3);assert.equal(page.truncated,true);assert.equal(page.ideas[0].id,b.idea.id);
  assert.deepEqual((await readdir(join(r,a.idea.path))).sort(),['metadata.json','origin.md']);
});
test('rename, generated maps, missing or stale projections never control reads',async t=>{
  const r=await fixture(t);let a=create(r);a=save(r,a,{title:'A | [link] <script>',summary:'Summary'});assert.equal(a.idea.status,'raw');assert.equal(a.idea.path,'ideas/idea-0001');
  const p=join(r,'ideas/README.md'),idx=join(r,'.content-index.json');assert.match(await readFile(p,'utf8'),/\.\/idea-0001\//);assert.ok(!(await readFile(p,'utf8')).includes('<script>'));
  await rm(p);await writeFile(idx,'{}');assert.equal(call(r,['idea','list']).total,1);assert.equal(read(r,'1').metadata.title,'A | [link] <script>');
  assert.equal(call(r,['idea','reindex']).total,1);assert.equal(JSON.parse(await readFile(idx,'utf8')).ideas[0].id,a.idea.id);assert.match(await readFile(p,'utf8'),/idea-0001/);
});
test('partial interview, explicit approval, optimistic conflict and restore',async t=>{
  const r=await fixture(t);let a=create(r,'Idea');const original=a.token;
  const nodes={focus:{state:'resolved',provenance:'confirmed'},audience:{state:'open',provenance:'unknown'}};
  a=save(r,a,{nodes});assert.equal(a.idea.status,'progress');assert.equal(read(r,'1').brief,null);
  a=save(r,a,{brief:'# Brief\nUnknown audience.\n'});const candidate=a.working_version;assert.equal(a.idea.approved_version,null);
  assert.equal(call(r,['idea','approve','1','--expected-token',original],undefined,2).status,'error');
  a=approve(r,a);const v=a.idea.approved_version;assert.ok(v>candidate);assert.equal(a.idea.status,'progress');assert.equal(read(r,'1').metadata.nodes.audience.state,'open');
  const saved=await readFile(join(r,a.idea.path,'versions/v'+v+'.md'),'utf8');const oldToken=a.token;
  a=save(r,a,{brief:'# New proposal\n'});assert.equal(a.idea.approved_version,v);assert.equal(read(r,'1').brief,'# New proposal\n');assert.equal(call(r,['idea','read','1','--version-number',String(v)]).brief,'# Brief\nUnknown audience.\n');
  assert.equal(call(r,['idea','save','1'],{expected_token:oldToken,title:'wrong'},2).status,'error');
  a=restore(r,a,v);assert.equal(read(r,'1').brief,'# Brief\nUnknown audience.\n');assert.equal(a.idea.approved_version,v);assert.ok(a.working_version>v);assert.equal(await readFile(join(r,a.idea.path,'versions/v'+v+'.md'),'utf8'),saved);
  a=approve(r,a);assert.ok(a.idea.approved_version>v);
});
test('lifecycle and reversible logical delete keep stable IDs and files',async t=>{
  const r=await fixture(t);let a=create(r,'Idea');a=save(r,a,{brief:'# Draft'});a=approve(r,a);const v=a.idea.approved_version;
  a=state(r,a,'complete');assert.equal(a.idea.status,'done');assert.equal(call(r,['idea','save','1'],{expected_token:a.token,title:'x'},2).status,'error');
  a=state(r,a,'archive');assert.equal(call(r,['idea','list']).total,0);assert.equal(call(r,['idea','list','--status','archived']).total,1);
  a=state(r,a,'delete');assert.equal(a.idea.status,'deleted');assert.equal(call(r,['idea','list','--status','deleted']).total,1);assert.ok(!(await readFile(join(r,'ideas/README.md'),'utf8')).includes('idea-0001'));
  assert.equal(create(r,'Another').idea.id,'idea-0002');assert.equal(read(r,'1').metadata.approved_version,v);
  a=state(r,a,'reopen');assert.equal(a.idea.status,'progress');assert.equal(read(r,'1').brief,'# Draft');
  let raw=create(r,'Raw');raw=state(r,raw,'delete');raw=state(r,raw,'reopen');assert.equal(raw.idea.status,'raw');
});
test('actual version dependencies are independent from semantic associations',async t=>{
  const r=await fixture(t);let a=create(r,'A'),b=create(r,'B'),c=create(r,'C');a=approve(r,save(r,a,{brief:'# A'}));const v=a.idea.approved_version;
  b=approve(r,save(r,b,{brief:'# B',dependencies:[{kind:'idea-brief',id:a.idea.id,version:v}]}));c=approve(r,save(r,c,{brief:'# C',relations:[{id:a.idea.id,kind:'related',strength:2,rationale:'Similar subject',version:v}]}));
  assert.equal(read(r,b.idea.id).needs_review,false);a=save(r,a,{brief:'# A2'});assert.equal(read(r,b.idea.id).needs_review,false);a=approve(r,a);
  const stale=read(r,b.idea.id);assert.equal(stale.needs_review,true);assert.equal(stale.approved_needs_review,true);assert.equal(stale.metadata.approved_version,b.idea.approved_version);assert.equal(read(r,c.idea.id).needs_review,false);
  assert.equal(call(r,['idea','save',c.idea.id],{expected_token:c.token,dependencies:[{kind:'idea-brief',id:a.idea.id,version:999}]},2).status,'error');
});
test('integrity conflicts, locking, invalid payloads and symlink protection',async t=>{
  const r=await fixture(t);let a=create(r,'Idea');a=save(r,a,{brief:'# Candidate'});
  await writeFile(join(r,a.idea.path,'idea-brief.md'),'Tampered');assert.equal(call(r,['idea','approve','1','--expected-token',a.token],undefined,2).status,'error');
  assert.equal(await readFile(join(r,a.idea.path,'idea-brief.md'),'utf8'),'Tampered');assert.equal(call(r,['idea','list']).total,1);
  await mkdir(join(r,'.content-flow/ideas.lock'));assert.equal(call(r,['idea','create'],{origin:'Locked'},2).status,'error');await rm(join(r,'.content-flow/ideas.lock'),{recursive:true});
  assert.equal(call(r,['idea','create'],{origin:'x',id:'../escape'},2).status,'error');assert.equal(call(r,['idea','read','../escape'],undefined,2).status,'error');
  if(process.platform!=='win32'){const outside=await mkdtemp(join(tmpdir(),'cf-outside-'));t.after(()=>rm(outside,{recursive:true,force:true}));await symlink(outside,join(r,'ideas/idea-0099'),'dir');assert.equal(call(r,['idea','read','99'],undefined,2).status,'error');assert.equal(call(r,['idea','create'],{origin:'Blocked'},2).status,'error');assert.deepEqual(await readdir(outside),[]);}
});
test('projection refresh error does not undo committed mutation',async t=>{
  const r=await fixture(t);let a=create(r,'Idea');const p=join(r,'ideas/README.md');await rm(p);await mkdir(p);
  a=save(r,a,{title:'Renamed'});assert.equal(a.status,'ok');assert.equal(a.warnings.length,1);assert.equal(read(r,'1').metadata.title,'Renamed');assert.equal(call(r,['idea','reindex'],undefined,2).status,'error');await rm(p,{recursive:true});assert.equal(call(r,['idea','reindex']).status,'ok');
});
test('selected reads are compact and malformed flags fail',async t=>{
  const r=await fixture(t);let a=create(r,'Idea');a=save(r,a,{brief:'# Secret draft'});
  const selected=call(r,['idea','read','1','--select','metadata.id,metadata.token']);assert.equal(selected['metadata.id'],'idea-0001');assert.equal(selected['metadata.token'],a.token);assert.equal(selected.brief,undefined);
  assert.equal(call(r,['idea','list','--limit','0'],undefined,2).status,'error');assert.equal(call(r,['idea','list','--offset','-1'],undefined,2).status,'error');assert.equal(call(r,['idea','approve','1'],undefined,2).status,'error');
});

test('approved knowledge dependencies use the actual KnowledgeStore and preserve historical brief approval',async t=>{
  const r=await fixture(t);const {KnowledgeStore}=await import('../dist/knowledge.js');const k=new KnowledgeStore(r);
  const proposal={domain:'profile',type:'voice',title:'Voice',summary:'Synthetic fixture',status:'active',tags:[],body:'# Voice v1'};
  let draft=await k.begin();const id=await k.save(draft,proposal);await k.approve(draft);const v=(await k.readDocument(id)).meta.version;
  let a=create(r,'With knowledge');a=approve(r,save(r,a,{brief:'# Brief',dependencies:[{kind:'knowledge',id,version:v}]}));const approved=a.idea.approved_version;
  assert.equal(read(r,a.idea.id).needs_review,false);
  draft=await k.begin();await k.save(draft,{...proposal,id,body:'# Voice v2'});await k.approve(draft);
  const changed=read(r,a.idea.id);assert.equal(changed.needs_review,true);assert.equal(changed.approved_needs_review,true);assert.equal(changed.metadata.approved_version,approved);
  assert.equal(call(r,['idea','read',a.idea.id,'--version-number',String(approved)]).brief,'# Brief');
  assert.equal((await k.readDocument(id,v)).body,'# Voice v1\n');
});
