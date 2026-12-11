import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, mkdir, readdir, copyFile, readFile, writeFile, mkdtemp, rename, rm, rmdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { KnowledgeStore, relocateLegacyDocument } from './knowledge.js';
import { setup } from './setup.js';
import { syncReferences } from './references.js';

const oldName='.content', newName='.content-flow';
const hash=(raw:Buffer|string)=>createHash('sha256').update(raw).digest('hex');
const json=(value:unknown)=>JSON.stringify(value,null,2)+'\n';
const absent=(e:unknown)=>(e as NodeJS.ErrnoException).code==='ENOENT';
function expect(ok:unknown,message:string):asserts ok {if(!ok)throw new Error(message);}
const token=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
async function exists(path:string) {try{return await lstat(path);}catch(e){if(absent(e))return null;throw e;}}
async function readJson(path:string) {return JSON.parse(await readFile(path,'utf8'));}

// Migration is offline and explicit. Close other agent sessions before running.
export async function migrate(workspace:string) {
  const root=resolve(workspace), source=join(root,oldName), target=join(root,newName);
  let stage:string|undefined,lock:string|undefined;
  const warnings:string[]=[];
  try {
    expect((await lstat(root)).isDirectory(),'Expected real workspace directory');
    expect(!await exists(target),'Destination .content-flow already exists; migration never merges or overwrites it');
    expect((await lstat(source)).isDirectory(),'Expected real legacy .content directory');
    expect((await lstat(join(source,'settings.json'))).isFile(),'Invalid legacy settings file');
    const settings=await readJson(join(source,'settings.json'));
    expect(settings?.schema_version===2,'Only schema 2 namespace migration is supported; schema 1 remains unchanged');
    expect((await lstat(join(root,'ideas'))).isDirectory(),'Expected existing ideas directory');
    const knowledge=await exists(join(source,'knowledge'));
    if(knowledge){
      expect(knowledge.isDirectory(),'Invalid legacy knowledge directory');
      const path=join(source,'knowledge','.lock');
      await mkdir(path,{mode:0o700}); // refuse an existing writer lock
      lock=path;
    }
    stage=await mkdtemp(join(root,'.content-flow-migrate-'));
    const next=join(stage,newName), paths:string[]=[];
    const copy=async (relative:string)=>{
      const from=join(source,relative),to=join(next,relative);
      const stat=await lstat(from);
      if(stat.isDirectory()){
        await mkdir(to,{mode:0o700});
        for(const name of (await readdir(from)).sort()){
          const child=relative?relative+'/'+name:name;
          if(child==='knowledge/.lock'&&lock)continue;
          await copy(child);
        }
      } else {
        expect(stat.isFile(),'Unsupported legacy entry: '+relative);
        await copyFile(from,to,constants.COPYFILE_EXCL);paths.push(relative);
      }
    };
    await copy('');
    await mkdir(join(stage,'ideas'));
    const changes=new Map<string,ReturnType<typeof relocateLegacyDocument>>();
    const hashes=new Map<string,{old:string;next:string}>();
    let textual=0;
    for(const relative of paths){
      if(!/^knowledge\/(?:profile|strategy)\/[a-z0-9-]+\/v[1-9][0-9]*\.md$/.test(relative)&&!/^knowledge\/drafts\/[a-z0-9-]+\/[a-z0-9-]+\.md$/.test(relative))continue;
      const path=join(next,relative),bytes=await readFile(path),raw=bytes.toString('utf8');
      expect(Buffer.from(raw).equals(bytes),'Invalid UTF-8 document: '+relative);
      const moved=relocateLegacyDocument(raw);
      changes.set(relative,moved);
      hashes.set(relative,{old:hash(bytes),next:hash(moved.raw)});
      if(moved.legacyText)textual++;
      if(moved.raw!==raw)await writeFile(path,moved.raw);
    }
    // Validate original hashes before replacing any manifest hash.
    for(const relative of paths.filter(p=>/^knowledge\/manifests\/[^/]+\.json$/.test(p))){
      const path=join(next,relative),manifest=await readJson(path);
      expect(Array.isArray(manifest?.entries),'Invalid legacy manifest: '+relative);
      for(const entry of manifest.entries){
        expect(entry&&typeof entry.id==='string'&&token.test(entry.id)&&['profile','strategy'].includes(entry.domain)&&Number.isSafeInteger(entry.version)&&entry.version>0,'Invalid legacy manifest entry');
        const revision='knowledge/'+entry.domain+'/'+entry.id+'/v'+entry.version+'.md';
        expect(entry.path===oldName+'/'+revision,'Invalid legacy revision path: '+relative);
        const h=hashes.get(revision);
        expect(h&&h.old===entry.sha256,'Legacy revision integrity conflict: '+entry.id);
        const meta=changes.get(revision)!.meta;
        expect(meta.id===entry.id&&meta.domain===entry.domain&&meta.version===entry.version,'Legacy revision metadata mismatch');
        entry.path=newName+'/'+revision;entry.sha256=h.next;
      }
      await writeFile(path,json(manifest));
    }
    const draftPath=join(next,'setup-draft.json');
    if(await exists(draftPath)){
      const draft=await readJson(draftPath);
      if(draft!==null){
        expect(typeof draft.draft_id==='string'&&token.test(draft.draft_id)&&draft.marks&&typeof draft.marks==='object'&&!Array.isArray(draft.marks),'Invalid legacy setup state');
        for(const [id,mark] of Object.entries(draft.marks) as [string,{fingerprint:string}][]){
          expect(token.test(id)&&mark&&typeof mark.fingerprint==='string','Invalid legacy confirmation mark');
          const moved=changes.get('knowledge/drafts/'+draft.draft_id+'/'+id+'.md');
          // Never bless an already edited/unconfirmed draft by recomputing its mark.
          if(moved){
            if(mark.fingerprint===moved.oldFingerprint)mark.fingerprint=moved.newFingerprint;
            else delete draft.marks[id];
          }
        }
        await writeFile(draftPath,json(draft));
      }
    }
    // Validate the relocated store with the normal reader before publication.
    const store=new KnowledgeStore(stage);
    const history=await store.verifyHistory();
    const view=await setup(stage,'read');
    expect(view.status==='ok','Relocated setup failed integrity validation');
    const index=await store.reindex();
    expect(!index.errors.length,'Relocated index failed integrity validation');
    const refs=await syncReferences(stage);
    expect(refs.status==='ok','Could not distribute shared references: '+JSON.stringify(refs.errors));
    if(textual)warnings.push(textual+' document(s) contain literal .content/ text; prose was preserved. Review embedded paths before removing the legacy backup.');
    expect(!await exists(target),'Destination appeared during migration; no overwrite');
    await rename(next,target);
    return {status:'ok',configuration:view.configuration,active_manifest:view.active_manifest,backup:oldName,destination:newName,...history,files_copied:paths.length,unconfirmed:view.unconfirmed,warnings,errors:[]};
  } catch(e) {
    return {status:'error',warnings,errors:[{message:e instanceof Error?e.message:String(e)}]};
  } finally {
    if(stage)await rm(stage,{recursive:true,force:true});
    if(lock)await rmdir(lock);
  }
}
