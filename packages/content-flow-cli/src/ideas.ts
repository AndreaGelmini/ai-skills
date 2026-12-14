import { randomUUID } from 'node:crypto';
import { lstat, rename, rm, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { ManagedFiles, hash, json, absent, expect } from './managed-files.js';
import { check } from './workspace.js';

type Json = Record<string, unknown>;
const states = ['raw','progress','done','archived','deleted'] as const;
type State = typeof states[number];
type Relation = {id:string; kind:string; strength:1|2|3; rationale:string; version?:number};
type Dependency = {kind:'knowledge'|'idea-brief'; id:string; version:number};
type Context = {title:string|null; summary:string; tags:string[]; nodes:Json; assessment:Json|null; relations:Relation[]; dependencies:Dependency[]};
type Revision = {version:number; sha256:string; kind:'candidate'|'approved'; created_at:string};
type Meta = Context & {schema_version:1; id:string; status:State; created_at:string; updated_at:string; token:string; origin_sha256:string; working_sha256:string|null; working_version:number|null; approved_version:number|null; revisions:Revision[]};
type Snapshot = {meta:Context & {schema_version:1; id:string; type:'idea-brief'; idea_id:string; version:number; status:Revision['kind']; created_at:string}; body:string};
type KnowledgeReader = {readDocument(id:string,version?:number):Promise<{meta:{id:string;version:number;status:string}}>};
type Options = {query?:string;status?:string;tag?:string;limit?:number;offset?:number;version?:number;token?:string};
const obj = (v:unknown): v is Json => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v:unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const positive = (v:unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0;
const digest = (v:unknown): v is string => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const date = (v:unknown): v is string => typeof v === 'string' && Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v;
const keys = (v:Json, allowed:readonly string[]) => expect(Object.keys(v).every(k=>allowed.includes(k)), 'Unknown input field');
const canonical = /^idea-(?:[0-9]{4}|[1-9][0-9]{4,})$/;
const safeId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const contextKeys = ['title','summary','tags','nodes','assessment','relations','dependencies'] as const;
const now = () => new Date().toISOString();
function ideaId(value:unknown): string {
  expect(typeof value==='string' && /^(?:idea-)?[0-9]+$/i.test(value), 'Expected an idea ID');
  const n=Number(value.replace(/^idea-/i,'')); expect(positive(n), 'Invalid idea ID');
  return 'idea-'+String(n).padStart(4,'0');
}
function validCanonical(v:unknown): v is string { return typeof v==='string' && canonical.test(v) && Number.isSafeInteger(Number(v.slice(5))) && Number(v.slice(5))>0; }
function context(m:Context): Context { return {title:m.title,summary:m.summary,tags:m.tags,nodes:m.nodes,assessment:m.assessment,relations:m.relations,dependencies:m.dependencies}; }
function validContext(v:unknown): asserts v is Context {
  expect(obj(v), 'Invalid idea context');
  expect(v.title===null || text(v.title) && v.title.length<=200, 'Invalid title');
  expect(typeof v.summary==='string' && v.summary.length<=300, 'Invalid summary');
  expect(Array.isArray(v.tags) && v.tags.length<=50 && v.tags.every(t=>text(t)&&t.length<=100), 'Invalid tags');
  expect(obj(v.nodes), 'Invalid nodes');
  for(const [id,n] of Object.entries(v.nodes)) {
    expect(/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,119}$/.test(id) && !['__proto__','prototype','constructor'].includes(id) && obj(n), 'Invalid node');
    keys(n,['state','provenance','detail','evidence']);
    expect(['open','resolved','deferred','declined','inapplicable'].includes(n.state as string) && ['confirmed','inferred','proposed','unknown'].includes(n.provenance as string), 'Invalid node state/provenance');
    expect(n.detail===undefined || typeof n.detail==='string', 'Invalid node detail');
    expect(n.evidence===undefined || typeof n.evidence==='string', 'Invalid node evidence');
  }
  if(v.assessment!==null) {
    const a=v.assessment; expect(obj(a) && a.rubric_version===1 && obj(a.criteria), 'Invalid assessment');
    keys(a,['rubric_version','criteria','ici','imi']);
    const ids=['C1','C2','C3','C4','C5','M1','M2','M3','M4','M5'];
    expect(Object.keys(a.criteria).length===10 && ids.every(k=>Object.hasOwn(a.criteria as Json,k)), 'Expected all assessment criteria');
    for(const k of ids) { const c=a.criteria[k]; expect(obj(c), 'Invalid criterion'); keys(c,['rating','reason','evidence']); expect([0,1,2].includes(c.rating as number) && text(c.reason)&&text(c.evidence), 'Invalid criterion rating/evidence'); }
    for(const k of ['ici','imi']) expect(typeof a[k]==='number' && Number.isInteger(a[k]) && (a[k] as number)>=0 && (a[k] as number)<=100, 'Invalid score');
  }
  expect(Array.isArray(v.relations) && Array.isArray(v.dependencies), 'Invalid relation/dependency arrays');
  for(const r of v.relations) { expect(obj(r), 'Invalid relation'); keys(r,['id','kind','strength','rationale','version']); expect(validCanonical(r.id)&&text(r.kind)&&[1,2,3].includes(r.strength as number)&&text(r.rationale)&&(r.version===undefined||positive(r.version)), 'Invalid relation'); }
  for(const d of v.dependencies) { expect(obj(d), 'Invalid dependency'); keys(d,['kind','id','version']); expect((d.kind==='knowledge' && typeof d.id==='string' && d.id.length<=100 && safeId.test(d.id) || d.kind==='idea-brief' && validCanonical(d.id)) && positive(d.version), 'Invalid dependency'); }
}
function validMeta(v:unknown,id:string): asserts v is Meta {
  expect(obj(v), 'Invalid idea metadata'); keys(v,[...contextKeys,'schema_version','id','status','created_at','updated_at','token','origin_sha256','working_sha256','working_version','approved_version','revisions']); validContext(v);
  const m=v as unknown as Meta;
  expect(m.schema_version===1 && m.id===id && validCanonical(m.id) && states.includes(m.status) && date(m.created_at)&&date(m.updated_at)&&text(m.token)&&digest(m.origin_sha256)&&(m.working_sha256===null||digest(m.working_sha256)), 'Invalid idea metadata');
  expect(Array.isArray(m.revisions), 'Invalid revision history'); const seen=new Set<number>();
  for(const r of m.revisions) { expect(obj(r)&&positive(r.version)&&digest(r.sha256)&&['candidate','approved'].includes(r.kind)&&date(r.created_at)&&!seen.has(r.version), 'Invalid revision entry'); seen.add(r.version); }
  expect(m.approved_version===null || m.revisions.some(r=>r.version===m.approved_version&&r.kind==='approved'), 'Invalid approved version');
  expect(m.working_sha256===null ? m.working_version===null : m.revisions.some(r=>r.version===m.working_version), 'Invalid working version');
}
function normalize(s:string) { return s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase(); }
function projection(m:Meta) { return {id:m.id,path:'ideas/'+m.id,title:m.title,summary:m.summary,tags:m.tags,status:m.status,approved_version:m.approved_version,updated_at:m.updated_at}; }
function markdown(s:string) { return s.replace(/[\r\n\t]/g,' ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/[\\|\[\]`*_]/g,'\\$&'); }
function snapshotRaw(s:Snapshot) { return '---\n'+json(s.meta)+'---\n'+s.body; }
function parseSnapshot(raw:string): Snapshot { expect(raw.startsWith('---\n'), 'Missing brief frontmatter'); const end=raw.indexOf('\n---\n',4); expect(end>=0,'Invalid brief frontmatter'); const meta:unknown=JSON.parse(raw.slice(4,end)); validContext(meta); return {meta:meta as Snapshot['meta'],body:raw.slice(end+5)}; }

export class IdeaStore {
  private files:ManagedFiles;
  constructor(private workspace:string, private knowledge:KnowledgeReader) { this.files=new ManagedFiles(workspace); }
  private base(id:string) { return 'ideas/'+id; }
  private async ready() { const r=await check(this.workspace); expect(r.status==='ok', 'Workspace not ready: '+JSON.stringify(r)); }
  private async meta(id:string):Promise<Meta> { try { const v:unknown=JSON.parse(await this.files.read(this.base(id)+'/metadata.json')); validMeta(v,id); return v; } catch(e) { if(absent(e))throw new Error('Unknown or incomplete idea: '+id); throw e; } }
  private async origin(m:Meta) { const body=await this.files.read(this.base(m.id)+'/origin.md'); expect(hash(body)===m.origin_sha256, 'Origin integrity conflict: '+m.id); return body; }
  private async working(m:Meta):Promise<string|null> {
    try { const body=await this.files.read(this.base(m.id)+'/idea-brief.md'); expect(m.working_sha256!==null&&hash(body)===m.working_sha256,'Working brief integrity conflict: '+m.id); const snapshot=await this.revision(m,m.working_version!); expect(snapshot.body===body,'Working snapshot mismatch: '+m.id); return body; }
    catch(e) { if(absent(e)&&m.working_sha256===null)return null; throw e; }
  }
  private async revision(m:Meta, version:number):Promise<Snapshot> {
    const r=m.revisions.find(x=>x.version===version); expect(r,'Unknown brief revision');
    const raw=await this.files.read(this.base(m.id)+'/versions/v'+version+'.md'); expect(hash(raw)===r.sha256,'Brief revision integrity conflict: '+m.id);
    const s=parseSnapshot(raw); expect(s.meta.idea_id===m.id&&s.meta.id===m.id+'-brief'&&s.meta.type==='idea-brief'&&s.meta.schema_version===1&&s.meta.version===version&&s.meta.status===r.kind&&s.meta.created_at===r.created_at&&text(s.body),'Brief revision metadata mismatch'); return s;
  }
  private async all():Promise<{ideas:Meta[];errors:{id:string;message:string}[]}> {
    const ideas:Meta[]=[],errors:{id:string;message:string}[]=[];
    for(const name of (await this.files.list('ideas')).sort()) { if(!canonical.test(name))continue;
      try { ideas.push(await this.meta(ideaId(name))); } catch(e) { errors.push({id:name,message:e instanceof Error?e.message:String(e)}); } }
    ideas.sort((a,b)=>Number(a.id.slice(5))-Number(b.id.slice(5))); return {ideas,errors};
  }
  private async refresh() {
    const {ideas,errors}=await this.all(); expect(!errors.length,'Cannot rebuild projections: '+JSON.stringify(errors));
    const rows=ideas.map(projection); await this.files.write('.content-index.json',json({schema_version:1,ideas:rows}));
    const lines=['# Ideas','','Generated from idea metadata. Do not edit; use `content-flow idea reindex`.','','| ID | Idea | Status |','| --- | --- | --- |'];
    for(const m of rows)if(m.status!=='deleted')lines.push('| '+m.id+' | ['+markdown(m.title??'(untitled)')+'](./'+m.id+'/) | '+m.status+' |');
    await this.files.write('ideas/README.md',lines.join('\n')+'\n'); return rows.length;
  }
  private async receipt(m:Meta) {
    const warnings:string[]=[]; try { await this.refresh(); } catch(e) { warnings.push('Idea committed; projection refresh failed: '+String(e)); }
    return {status:'ok',idea:projection(m),token:m.token,working_version:m.working_version,working_sha256:m.working_sha256,errors:[],warnings};
  }
  private async locked<T>(fn:()=>Promise<T>):Promise<T> { await this.ready(); return this.files.lock('.content-flow/ideas.lock',fn,'Idea Store'); }
  private async verify(m:Meta, token:unknown) { expect(text(token)&&token===m.token,'Missing or stale idea token; read the current idea'); await this.origin(m); const body=await this.working(m); if(m.approved_version!==null)await this.revision(m,m.approved_version); return body; }
  private async validateLinks(m:Meta) {
    for(const r of m.relations) { expect(r.id!==m.id,'Self relation'); const target=await this.meta(r.id); if(r.version!==undefined)await this.revision(target,r.version); }
    for(const d of m.dependencies) {
      if(d.kind==='knowledge')await this.knowledge.readDocument(d.id,d.version);
      else { expect(d.id!==m.id,'Self dependency'); const s=await this.revision(await this.meta(d.id),d.version); expect(s.meta.status==='approved','Expected approved dependency'); }
    }
  }
  private async stale(deps:Dependency[]) {
    const findings:{dependency:Dependency;current_version:number|null;reason:string}[]=[];
    for(const d of deps) {
      try { let current:number|null;
        if(d.kind==='knowledge')current=(await this.knowledge.readDocument(d.id)).meta.version;
        else { const target=await this.meta(d.id); expect(target.status!=='deleted','Dependency deleted'); current=target.approved_version; if(current!==null)await this.revision(target,current); }
        if(current!==d.version)findings.push({dependency:d,current_version:current,reason:'upstream revision changed'});
      } catch(e) { findings.push({dependency:d,current_version:null,reason:'dependency unavailable: '+String(e)}); }
    } return findings;
  }
  private touch(m:Meta) { m.token=randomUUID(); m.updated_at=now(); }
  private async checkpoint(m:Meta,body:string,kind:Revision['kind']) {
    const relative=this.base(m.id)+'/versions'; await this.files.dir(relative,true);
    const occupied=(await this.files.list(relative)).map(n=>/^v([1-9][0-9]*)\.md$/.exec(n)).filter(Boolean).map(n=>Number(n![1]));
    const version=Math.max(0,...occupied,...m.revisions.map(r=>r.version))+1; expect(positive(version),'Version exhausted');
    const created_at=now(); const raw=snapshotRaw({meta:{...context(m),schema_version:1,id:m.id+'-brief',type:'idea-brief',idea_id:m.id,version,status:kind,created_at},body});
    await this.files.write(relative+'/v'+version+'.md',raw,true); m.revisions.push({version,sha256:hash(raw),kind,created_at}); return version;
  }
  private async persist(m:Meta, oldBody:string|null, body:string|null) {
    const path=this.base(m.id)+'/idea-brief.md'; const changed=oldBody!==body;
    const before=await this.meta(m.id); expect(before.token===m.token,'Idea changed during write'); expect(await this.working(before)===oldBody,'Working brief changed during write');
    if(changed) { expect(body!==null,'Cannot erase working brief'); await this.files.write(path,body); }
    m.working_sha256=body===null?null:hash(body); this.touch(m);
    try { validMeta(m,m.id); await this.files.write(this.base(m.id)+'/metadata.json',json(m)); }
    catch(e) { if(changed) { if(oldBody!==null)await this.files.write(path,oldBody); else await rm(await this.files.path(path)); } throw e; }
    return this.receipt(m);
  }
  async create(input:unknown) { return this.locked(async()=>{
    expect(obj(input),'Expected idea create object'); keys(input,['origin','title','summary','tags']); expect(text(input.origin),'Missing original input');
    const inventory=await this.all(); expect(!inventory.errors.length,'Idea metadata integrity conflict: '+JSON.stringify(inventory.errors));
    const names=await this.files.list('ideas'); const occupied=names.filter(n=>canonical.test(n)).map(n=>Number(n.slice(5))); const n=Math.max(0,...occupied)+1; expect(positive(n),'Idea ID exhausted'); const id=ideaId(String(n));
    const origin=input.origin; const created_at=now(); const m:Meta={schema_version:1,id,title:input.title===undefined?null:input.title as string|null,summary:input.summary===undefined?'':input.summary as string,tags:input.tags===undefined?[]:input.tags as string[],nodes:{},assessment:null,relations:[],dependencies:[],status:'raw',created_at,updated_at:created_at,token:randomUUID(),origin_sha256:hash(origin),working_sha256:null,working_version:null,approved_version:null,revisions:[]}; validMeta(m,id);
    const parent=await this.files.dir('ideas'); const temp=await mkdtemp(join(parent,'.create-')); const tempRelative='ideas/'+temp.slice(parent.length+1);
    try { await this.files.write(tempRelative+'/origin.md',origin,true); await this.files.write(tempRelative+'/metadata.json',json(m),true); const target=join(parent,id); try { await lstat(target); throw new Error('Idea ID collision'); } catch(e) { if(!absent(e))throw e; } await rename(temp,target); }
    finally { await rm(temp,{recursive:true,force:true}); }
    return this.receipt(m);
  }); }
  async list(options:Options={},search=false) {
    await this.ready(); const limit=options.limit??50,offset=options.offset??0; expect(positive(limit)&&limit<=500&&Number.isSafeInteger(offset)&&offset>=0,'Invalid limit/offset');
    if(options.status!==undefined)expect(states.includes(options.status as State),'Invalid status'); if(options.tag!==undefined)expect(text(options.tag),'Empty tag');
    if(search)expect(text(options.query),'Search requires --query'); const q=normalize(options.query??'').trim();
    if(search&&/^(?:idea-)?[0-9]+$/.test(q)) { const m=await this.meta(ideaId(q)); return {status:'ok',total:1,offset:0,truncated:false,ideas:[{...projection(m),match:'id'}],errors:[]}; }
    const {ideas,errors}=await this.all(); const hits=ideas.filter(m=>(options.status?m.status===options.status:!['archived','deleted'].includes(m.status))&&(!options.tag||m.tags.some(t=>normalize(t)===normalize(options.tag!)))).flatMap(m=>{
      const title=normalize(m.title??''),hay=normalize([m.title??'',m.summary,...m.tags].join(' '));
      if(search&&!q.split(/\s+/).every(t=>hay.includes(t)))return [];
      return [{...projection(m),...(search?{match:title===q?'exact-title':title.includes(q)?'title':'metadata'}:{})}]; });
    if(search)hits.sort((a,b)=>({ 'exact-title':0,title:1,metadata:2 }[a.match as 'title']??3)-({'exact-title':0,title:1,metadata:2}[b.match as 'title']??3));
    return {status:errors.length?'error':'ok',total:hits.length,offset,truncated:offset+limit<hits.length,ideas:hits.slice(offset,offset+limit),errors};
  }
  async read(value:string,version?:number) {
    await this.ready(); const m=await this.meta(ideaId(value)); const origin=await this.origin(m);
    const approved=m.approved_version===null?null:await this.revision(m,m.approved_version);
    const selected=version===undefined?null:await this.revision(m,version); const brief=selected?selected.body:await this.working(m);
    const dependencies=selected?.meta.dependencies??m.dependencies; const stale=await this.stale(dependencies); const approved_stale=approved?await this.stale(approved.meta.dependencies):[];
    return {status:'ok',metadata:m,origin,brief,selected_revision:selected?.meta??null,approved:approved?.meta??null,needs_review:stale.length>0,stale,approved_needs_review:approved_stale.length>0,approved_stale,errors:[]};
  }
  async save(value:string,input:unknown) { return this.locked(async()=>{
    expect(obj(input),'Expected idea save object'); keys(input,['expected_token','brief','checkpoint',...contextKeys]); const m=await this.meta(ideaId(value)); expect(['raw','progress'].includes(m.status),'Reopen idea before editing'); const old=await this.verify(m,input.expected_token);
    expect(Object.keys(input).some(k=>k!=='expected_token'),'Empty idea patch'); if(input.checkpoint!==undefined)expect(typeof input.checkpoint==='boolean','Invalid checkpoint');
    for(const k of contextKeys)if(Object.hasOwn(input,k))(m as unknown as Json)[k]=input[k];
    if(!Object.hasOwn(input,'assessment')&&Object.keys(input).some(k=>k!=='expected_token'&&k!=='checkpoint'))m.assessment=null;
    const body=Object.hasOwn(input,'brief')?input.brief:old; expect(body===null&&!Object.hasOwn(input,'brief')||text(body),'Invalid brief'); validContext(m); await this.validateLinks(m);
    if(input.checkpoint||body!==old){expect(text(body),'Checkpoint requires brief'); m.working_version=await this.checkpoint(m,body,'candidate');}
    if(m.status==='raw'&&['brief','nodes','assessment','relations','dependencies','checkpoint'].some(k=>Object.hasOwn(input,k)))m.status='progress'; return this.persist(m,old,body as string|null);
  }); }
  async approve(value:string,token:unknown) { return this.locked(async()=>{
    const m=await this.meta(ideaId(value)); expect(m.status==='progress','Expected idea in progress'); const body=await this.verify(m,token); expect(text(body),'No working brief'); await this.validateLinks(m);
    m.approved_version=await this.checkpoint(m,body,'approved'); m.working_version=m.approved_version; return this.persist(m,body,body);
  }); }
  async restore(value:string,version:number,token:unknown) { return this.locked(async()=>{
    const m=await this.meta(ideaId(value)); expect(['raw','progress'].includes(m.status),'Reopen idea before restore'); const old=await this.verify(m,token); const s=await this.revision(m,version); Object.assign(m,context(s.meta)); await this.validateLinks(m);
    m.status='progress'; m.working_version=await this.checkpoint(m,s.body,'candidate'); return this.persist(m,old,s.body);
  }); }
  async transition(value:string,action:string,token:unknown) { return this.locked(async()=>{
    const m=await this.meta(ideaId(value)); const old=await this.verify(m,token);
    if(action==='reopen') { expect(['done','archived','deleted'].includes(m.status),'Idea already open'); m.status=old!==null||m.revisions.length||Object.keys(m.nodes).length||m.assessment!==null||m.relations.length||m.dependencies.length?'progress':'raw'; }
    else if(action==='complete') { expect(m.status==='progress'||m.status==='raw','Reopen idea first'); m.status='done'; }
    else if(action==='archive') { expect(m.status!=='deleted'&&m.status!=='archived','Reopen idea first'); m.status='archived'; }
    else { expect(action==='delete'&&m.status!=='deleted','Invalid lifecycle transition'); m.status='deleted'; }
    return this.persist(m,old,old);
  }); }
  async reindex() { return this.locked(async()=>({status:'ok',total:await this.refresh(),errors:[]})); }
}

export async function ideaCommand(workspace:string, knowledge:KnowledgeReader, action:string, args:string[], options:Options, stdin:()=>Promise<unknown>) {
  const store=new IdeaStore(workspace,knowledge);
  const allowed:Record<string,string[]>={list:['status','tag','limit','offset'],search:['query','status','tag','limit','offset'],read:['version'],approve:['token'],restore:['version','token'],complete:['token'],archive:['token'],delete:['token'],reopen:['token']};
  expect(Object.entries(options).every(([k,v])=>v===undefined||(allowed[action]??[]).includes(k)),'Unexpected idea command option');
  if(action==='create'&&!args.length)return store.create(await stdin());
  if((action==='list'||action==='search')&&!args.length)return store.list(options,action==='search');
  if(action==='read'&&args.length===1)return store.read(args[0],options.version);
  if(action==='save'&&args.length===1)return store.save(args[0],await stdin());
  if(action==='approve'&&args.length===1)return store.approve(args[0],options.token);
  if(action==='restore'&&args.length===1){expect(positive(options.version),'Restore requires --version-number');return store.restore(args[0],options.version,options.token);}
  if(action==='reindex'&&!args.length)return store.reindex();
  if(['complete','archive','delete','reopen'].includes(action)&&args.length===1)return store.transition(args[0],action,options.token);
  throw new Error('Unknown idea command; use --help');
}
