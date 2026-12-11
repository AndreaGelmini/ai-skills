import { lstat, mkdir, readFile, mkdtemp, writeFile, link, rename, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { check, init } from './workspace.js';

const names = ['cli-reference.md','skill-catalog.md'] as const;
const absent = (e: unknown) => (e as NodeJS.ErrnoException).code === 'ENOENT';
async function exists(path: string, kind: 'directory'|'file') {
  try {
    const s = await lstat(path);
    if (kind === 'directory' ? !s.isDirectory() : !s.isFile()) throw new Error('Expected real '+kind+': '+path);
    return true;
  } catch(e) { if (absent(e)) return false; throw e; }
}

// The installed package is the source. Init never replaces files; explicit sync
// replaces only these two distributable references, not workspace knowledge.
export async function syncReferences(workspace: string, refresh = true) {
  const result = {...await check(workspace), updated: [] as string[], unchanged: [] as string[]};
  if (result.status !== 'ok') return result;
  const root = resolve(workspace), skills = join(root,'.content-flow','references'), dir = join(skills,'skills');
  let current = '.content-flow/references/skills';
  try {
    const sources = await Promise.all(names.map(name=>readFile(new URL('./references/'+name,import.meta.url))));
    const hasSkills = await exists(skills,'directory');
    const hasDir = hasSkills && await exists(dir,'directory');
    const present: boolean[] = [];
    for (const name of names) {
      current = '.content-flow/references/skills/'+name;
      present.push(hasDir && await exists(join(dir,name),'file'));
    }
    if (!hasSkills) { current='.content-flow/references'; await mkdir(skills); result.created.push(current); }
    if (!hasDir) { current='.content-flow/references/skills'; await mkdir(dir); result.created.push(current); }
    for (const [i,name] of names.entries()) {
      current = '.content-flow/references/skills/'+name;
      const target = join(dir,name), source = sources[i];
      if (present[i]) {
        if (source.equals(await readFile(target))) { result.unchanged.push(current); continue; }
        if (!refresh) {
          result.unchanged.push(current);
          result.warnings.push({path:current,message:'Reference differs; use references sync to refresh explicitly.'});
          continue;
        }
      }
      const temp = await mkdtemp(join(dir,'.reference-'));
      try {
        const file = join(temp,'data');
        await writeFile(file,source,{flag:'wx'});
        if (present[i]) {
          if (!await exists(target,'file')) throw new Error('Reference disappeared during refresh');
          await rename(file,target);
          result.updated.push(current);
        } else {
          await link(file,target);
          result.created.push(current);
        }
      } finally { await rm(temp,{recursive:true,force:true}); }
    }
  } catch(e) {
    result.status='error';
    result.errors.push({path:current,message:e instanceof Error?e.message:String(e)});
  }
  return result;
}

export async function initializeWorkspace(workspace: string) {
  const initial = await init(workspace);
  if (initial.status !== 'ok') return initial;
  const refs = await syncReferences(workspace,false);
  return {...refs,created:[...initial.created,...refs.created],warnings:[...initial.warnings,...refs.warnings]};
}
