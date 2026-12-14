#!/usr/bin/env node
import process from 'node:process';
const keys = ['C1','C2','C3','C4','C5','M1','M2','M3','M4','M5'];
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = v => typeof v === 'string' && v.trim().length > 0;
try {
  let input = '';
  for await (const chunk of process.stdin) input += chunk;
  const value = JSON.parse(input);
  if (!object(value) || value.rubric_version !== 1 || !object(value.criteria)) throw new Error('Expected rubric_version 1 and criteria object');
  const c = value.criteria;
  if (Object.keys(c).length !== keys.length || keys.some(k => !Object.hasOwn(c,k))) throw new Error('Exactly C1-C5 and M1-M5 required');
  for (const k of keys) {
    const v = c[k];
    if (!object(v) || ![0,1,2].includes(v.rating) || !text(v.reason) || !text(v.evidence)) throw new Error('Invalid criterion '+k+': rating 0/1/2, reason and evidence required');
  }
  const sum = prefix => 10 * keys.filter(k => k.startsWith(prefix)).reduce((n,k) => n + c[k].rating,0);
  console.log(JSON.stringify({status:'ok',rubric_version:1,ici:sum('C'),imi:sum('M')}));
} catch (error) {
  console.log(JSON.stringify({status:'error',errors:[{message:error.message}]}));
  process.exitCode = 2;
}
