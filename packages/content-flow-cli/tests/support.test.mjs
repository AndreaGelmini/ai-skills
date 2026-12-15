import { test } from 'node:test';
import { tempWorkspace, runCli } from './test-utils.mjs';
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile, rm, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { resolveSkill } from '../dist/skill-resolve.js';
import { selectors,selectOutput,compactSetup } from '../dist/output.js';
import { reviewStatus,validateDelegation,validateEvolution } from '../dist/preferences.js';
const fixture=t=>tempWorkspace(t,'cf-support-');
async function skill(root,location,name='interview-loop'){const dir=join(root,location,name);await mkdir(dir,{recursive:true});await writeFile(join(dir,'SKILL.md'),'---\nname: '+name+'\n---\nBody');return dir;}
test('skill resolver handles missing, local precedence, aliases and ambiguity',async t=>{
 const root=await fixture(t),home=await fixture(t);
 assert.equal((await resolveSkill(root,'interview-loop',home)).resolution,'not_found');
 await skill(home,'.agents/skills');assert.equal((await resolveSkill(root,'interview-loop',home)).scope,'user');
 const dir=await skill(root,'.agents/skills');assert.equal((await resolveSkill(root,'interview-loop',home)).scope,'project');
 if(process.platform!=='win32'){await mkdir(join(root,'.opencode/skills'),{recursive:true});await symlink(dir,join(root,'.opencode/skills/interview-loop'),'dir');assert.equal((await resolveSkill(root,'interview-loop',home)).resolution,'found');}
 await skill(root,'.claude/skills');assert.equal((await resolveSkill(root,'interview-loop',home)).resolution,'ambiguous');
 await assert.rejects(resolveSkill(root,'../secret',home));
});
test('unusable local definition does not silently select global copy',async t=>{
 const root=await fixture(t),home=await fixture(t);await skill(home,'.agents/skills');
 const local=await skill(root,'.agents/skills');await rm(join(local,'SKILL.md'));
 assert.equal((await resolveSkill(root,'interview-loop',home)).resolution,'unusable');
 if(process.platform!=='win32'){await rm(local,{recursive:true});await symlink(join(root,'missing'),local,'dir');assert.equal((await resolveSkill(root,'interview-loop',home)).resolution,'unusable');}
});
test('selectors preserve false, zero, null, empty collections and error state',()=>{
 const s=selectOutput({status:'error',errors:['problem'],a:{b:false,c:0,d:null,e:[]}},selectors('a.b,a.c,a.d,a.e,a.missing'));
 assert.deepEqual(s,{status:'error',errors:['problem'],'a.b':false,'a.c':0,'a.d':null,'a.e':[],unavailable:['a.missing']});
 assert.throws(()=>selectors('__proto__'));assert.throws(()=>selectors('a..b'));
 const c=compactSetup({status:'ok',configuration:'pending',draft:{id:'d',documents:[{body:'secret'}]},changed:{documents:[{id:'one'}]},missing:[],unaddressed_optional:[],unconfirmed:[],errors:[]});
 assert.equal(c.draft_id,'d');assert.ok(!JSON.stringify(c).includes('secret'));
});
test('review dates use elapsed UTC days, not local DST or a profile update',()=>{
 const base={configuration:'approved',profile_evolution:{mode:'mixed',review_interval_days:7},last_reviewed_at:'2026-03-25T10:00:00.000Z'};
 assert.equal(reviewStatus(base,new Date('2026-04-01T09:59:59Z')).due,false);
 assert.equal(reviewStatus(base,new Date('2026-04-01T10:00:00Z')).due,true);
 assert.equal(reviewStatus(base,new Date('2026-04-03T10:00:00Z')).overdue_days,2);
 assert.equal(reviewStatus({...base,last_reviewed_at:null}).due,true);
 assert.equal(reviewStatus({...base,configuration:'pending'}).due,false);
 assert.equal(reviewStatus({configuration:'approved'}).enabled,false);
});
test('execution profile validation is provider neutral and rejects unknown keys',()=>{
 validateDelegation({enabled:true,profiles:{light:{model:'openai/model',reasoning_effort:'low'}},fallback:'ask'});
 validateDelegation({enabled:false,profiles:{},fallback:'ask'});
 validateEvolution({mode:'manual',review_interval_days:null});
 assert.throws(()=>validateDelegation({enabled:true,profiles:{unknown:{model:'foo'}},fallback:'ask'}));
 assert.throws(()=>validateEvolution({mode:'mixed',review_interval_days:-1}));
});

// Compare the public command with package metadata, not a release-specific literal.
test('public CLI reports the package version', async t=>{
  const root=await fixture(t);
  const {version}=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
  const result=runCli(root,['--version']);
  assert.equal(result.status,0,result.stderr+result.stdout);
  assert.equal(result.stdout.trim(),version);
});
