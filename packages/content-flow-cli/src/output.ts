type Json = Record<string, unknown>;
function obj(v: unknown): v is Json { return v !== null && typeof v === 'object' && !Array.isArray(v); }
export function selectors(raw: string): string[] {
  const paths=raw.split(',').map(p=>p.trim());
  if (!paths.length || paths.some(p=>!/^\w+(?:\.\w+)*$/.test(p)||p.split('.').some(k=>['__proto__','prototype','constructor'].includes(k)))) throw new Error('Invalid --select paths (comma-separated object keys)');
  return [...new Set(paths)];
}
export function selectOutput(value: Json, paths: string[]) {
  const result: Json = {status:value.status,errors:value.errors??[]};
  const unavailable: string[]=[];
  for(const path of paths){
    let current:unknown=value;
    for(const key of path.split('.')){
      if(!obj(current)||!Object.hasOwn(current,key)){current=undefined;break;}
      current=current[key];
    }
    if(current===undefined) unavailable.push(path); else result[path]=current;
  }
  if(unavailable.length) result.unavailable=unavailable;
  if(Object.hasOwn(value,'warnings'))result.warnings=value.warnings;
  return result;
}
export function compactSetup(value: Json) {
  const draft=obj(value.draft)?value.draft:null;
  return {status:value.status,configuration:value.configuration,active_manifest:value.active_manifest,draft_id:draft?.id??null,
    changed:value.changed??{},missing:value.missing,unaddressed_optional:value.unaddressed_optional,blocked_optional:value.blocked_optional,unconfirmed:value.unconfirmed,
    errors:value.errors,...(value.warnings?{warnings:value.warnings}:{})};
}
