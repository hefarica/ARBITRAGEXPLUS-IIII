#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
const rootArg = process.argv.indexOf('--root');
const write = process.argv.includes('--write');
const ROOT = rootArg > -1 ? process.argv[rootArg+1] : 'services/api-server/src';
const exts = ['.ts', '.tsx'];
const re = /from\s+['\"]([^'\"]+)['\"]|require\(['\"]([^'\"]+)['\"]\)/g;
function walk(dir){
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(d=>{
    if(d.name==='node_modules' || d.name.startsWith('.')) return [];
    const p = path.join(dir,d.name);
    if(d.isDirectory()) return walk(p);
    if(d.isFile() && exts.includes(path.extname(p))) return [p];
    return [];
  });
}
let changed=0, scanned=0;
for(const file of walk(ROOT)){
  const src = fs.readFileSync(file,'utf8'); scanned++;
  const out = src.replace(re, (m, a, b)=>{
    const spec = a||b; if(!spec) return m;
    if(spec.startsWith('.') && spec.endsWith('.js')){
      return m.replace(spec, spec.slice(0,-3));
    }
    return m;
  });
  if(out!==src){
    changed++; if(write) fs.writeFileSync(file, out, 'utf8');
    else console.log('[DRY] would change', file);
  }
}
console.log(`[manu-codemod] scanned=${scanned} changed=${changed}`);
