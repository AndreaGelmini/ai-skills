#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { readFile } from 'node:fs/promises';
import { check } from './workspace.js';
import { migrate } from './migration.js';
import { initializeWorkspace, syncReferences } from './references.js';
import { setup, review } from './setup.js';
import { compactSetup, selectors, selectOutput } from './output.js';
import { resolveSkill } from './skill-resolve.js';
import { KnowledgeStore, type Filter } from './knowledge.js';
import { asset } from './assets.js';
import { ideaCommand } from './ideas.js';
async function stdinJson(): Promise<unknown> { let text = ''; for await (const chunk of process.stdin) text += chunk; return JSON.parse(text); }
const help = `Usage: content-flow [--workspace PATH] <command>
  --version | --help
  check | init
  migrate  (copy and relocate a legacy schema 2 .content workspace)
  references sync  (refresh local shared Markdown references)
  setup read [--details] | save (JSON stdin) | approve | discard
  knowledge list [--domain DOMAIN] [--type TYPE] [--tag TAG] [--status STATUS] [--limit N]
  knowledge search --query TEXT [same filters]
  knowledge read ID [ID ...] [--version-number N]
  knowledge save (one document JSON stdin, including provenance) | archive ID | approve | reindex
  idea create (JSON stdin) | list [--status STATE] [--tag TAG] [--limit N] [--offset N]
  idea search --query TEXT [same filters] | read ID [--version-number N]
  idea save ID (JSON stdin) | approve ID --expected-token TOKEN
  idea restore ID --version-number N --expected-token TOKEN
  idea complete|archive|delete|reopen ID --expected-token TOKEN | reindex
  asset folder | list | import PATH
  skill resolve NAME
  review status | complete
  Writes return compact results; --full returns full metadata. Read commands support --select KEY[,KEY] (dotted object keys).`;
function expect(ok: unknown, msg: string): asserts ok { if (!ok) throw new Error(msg); }
function integer(x: string|undefined, zero = false) { if (x === undefined) return undefined; const n = Number(x); expect(/^\d+$/.test(x) && Number.isSafeInteger(n) && n >= (zero ? 0 : 1),zero?'Expected nonnegative integer':'Expected positive integer'); return n; }
try {
  const {values:v,positionals:p} = parseArgs({options:{workspace:{type:'string'},help:{type:'boolean',short:'h'},version:{type:'boolean'},details:{type:'boolean'},full:{type:'boolean'},select:{type:'string'},domain:{type:'string'},type:{type:'string'},tag:{type:'string'},status:{type:'string'},query:{type:'string'},limit:{type:'string'},'version-number':{type:'string'},offset:{type:'string'},'expected-token':{type:'string'}},allowPositionals:true});
  if (v.help) console.log(help);
  else if (v.version) console.log(JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version);
  else {
    expect(v.workspace !== '', 'Workspace path cannot be empty'); const root = v.workspace ?? process.cwd();
    const [cmd,action,...args] = p; const store = new KnowledgeStore(root); let result:unknown;
    const readOnly=cmd==='check'||cmd==='setup'&&action==='read'||cmd==='knowledge'&&['list','search','read'].includes(action)||cmd==='idea'&&['list','search','read'].includes(action)||cmd==='asset'&&action==='list'||cmd==='skill'&&action==='resolve'||cmd==='review'&&action==='status';
    const paths=v.select===undefined?undefined:selectors(v.select);expect(!paths||readOnly,'--select is supported on read-only commands');
    if ((cmd==='check'||cmd==='init') && p.length===1) result = await (cmd==='check'?check:initializeWorkspace)(root);
    else if(cmd==='migrate'&&p.length===1)result=await migrate(root);
    else if(cmd==='references'&&action==='sync'&&!args.length)result=await syncReferences(root);
    else if (cmd==='setup' && p.length===2 && ['read','save','approve','discard'].includes(action)) result = await setup(root,action,action==='save'?await stdinJson():undefined,v.details);
    else if (cmd==='knowledge') {
      if (action==='list'||action==='search') { expect(args.length===0,'Unexpected arguments'); const filter:Filter = {domain:v.domain as Filter['domain'],type:v.type,status:v.status as Filter['status'],tag:v.tag,limit:integer(v.limit)}; expect(action!=='search'||!!v.query,'Search requires --query'); const r = action==='search'?await store.search(v.query!,filter):await store.list(filter); result={status:r.errors.length?'error':'ok',...r}; }
      else if (action==='read') { expect(args.length>0,'Expected document IDs'); result={status:'ok',documents:await store.readDocuments(args,integer(v['version-number']))}; }
      else if (action==='reindex' && !args.length) { const r=await store.reindex();result={status:r.errors.length?'error':'ok',...r}; }
      else if (action==='save' && !args.length) result=await setup(root,'save',{documents:[await stdinJson()]},v.details);
      else if (action==='archive' && args.length===1) result=await setup(root,'save',{archive:args},v.details);
      else if (action==='approve' && !args.length) result=await setup(root,'approve',undefined,v.details);
      else throw new Error('Unknown knowledge command');
    } else if (cmd==='idea') {
      expect(v.domain===undefined&&v.type===undefined,'Unexpected idea command option');
      result=await ideaCommand(root,store,action,args,{query:v.query,status:v.status,tag:v.tag,limit:integer(v.limit),offset:integer(v.offset,true),version:integer(v['version-number']),token:v['expected-token']},stdinJson);
    } else if (cmd==='asset' && ((['folder','list'].includes(action)&&!args.length)||(action==='import'&&args.length===1))) result=await asset(root,action,args[0]);
    else if(cmd==='skill'&&action==='resolve'&&args.length===1)result=await resolveSkill(root,args[0]);
    else if(cmd==='review'&&['status','complete'].includes(action)&&!args.length)result=await review(root,action);
    else throw new Error('Unknown command; use --help');
    const original=result as Record<string,unknown>;const status=original.status;
    if(!v.full&&!v.details&&((cmd==='setup'&&action!=='read')||(cmd==='knowledge'&&['save','approve','archive'].includes(action))))result=compactSetup(original);
    if(!v.full&&cmd==='knowledge'&&action==='reindex')result={status,generation:original.generation,total:(original.documents as unknown[]).length,errors:original.errors};
    if(paths)result=selectOutput(result as Record<string,unknown>,paths);
    console.log(JSON.stringify(result,null,2)); process.exitCode=status==='ok'?0:status==='incomplete'?1:2;
  }
} catch (e) { console.log(JSON.stringify({status:'error',errors:[{message:e instanceof Error?e.message:String(e)}]},null,2)); process.exitCode=2; }
