import { lstat, realpath, readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
const locations=['.agents/skills','.opencode/skills','.codex/skills','.claude/skills','.pi/skills'];
type Match={path:string;realpath:string};
type Issue={path:string;message:string};
const absent=(e:unknown)=>(e as NodeJS.ErrnoException).code==='ENOENT';
async function scan(root:string,name:string,user=false){
  const matches:Match[]=[],errors:Issue[]=[];
  for(const location of (user?[...locations,'.config/opencode/skills','.pi/agent/skills']:locations)){
    const dir=join(root,location,name),path=join(dir,'SKILL.md');
    try { await lstat(dir); } catch(e){if(!absent(e))errors.push({path,message:String(e)});continue;}
    try{
      const actual=await realpath(path);
      if(!(await lstat(actual)).isFile())throw new Error('SKILL.md is not a regular file');
      const body=await readFile(actual,'utf8');
      const front=/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(body)?.[1];
      if(!front||!front.split(/\r?\n/).some(line=>line.trim()===('name: '+name)||line.trim()===('name: "'+name+'"')||line.trim()===("name: '"+name+"'")))throw new Error('Skill metadata name mismatch');
      matches.push({path,realpath:actual});
    }catch(e){errors.push({path,message:String(e)});}
  }
  return {matches,errors};
}
export async function resolveSkill(workspace:string,name:string,home=homedir()){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)||name.length>100)throw new Error('Invalid skill name');
  const root=resolve(workspace);
  if(!(await lstat(root)).isDirectory())throw new Error('Invalid workspace');
  let scope='project',result=await scan(root,name);
  if(!result.matches.length&&!result.errors.length&&resolve(home)!==root){scope='user';result=await scan(resolve(home),name,true);}
  const unique=[...new Map(result.matches.map(m=>[m.realpath,m])).values()];
  const resolution=result.errors.length?'unusable':unique.length>1?'ambiguous':unique.length?'found':'not_found';
  return {status:resolution==='found'?'ok':resolution==='not_found'?'incomplete':'error',resolution,name,scope,path:resolution==='found'?unique[0].path:null,matches:result.matches,errors:resolution==='ambiguous'?[...result.errors,{path:root,message:'Multiple distinct skill definitions; select explicitly'}]:result.errors};
}
