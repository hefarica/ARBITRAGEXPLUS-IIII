#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
const rootArg = process.argv.indexOf('--root');
const write = process.argv.includes('--write');
const ROOT = rootArg > -1 ? process.argv[rootArg+1] : 'services/api-server/src';
const re = /from\s+['\"]([^'\"]+)['\"]|require\(['\"]([^'\"]+)['\"]\)/g;
const tsExts = ['.ts','.tsx'];
function walk(dir){
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(d=>{
    if(d.name==='node_modules' || d.name.startsWith('.')) return [];
    const p = path.join(dir,d.name);
    if(d.isDirectory()) return walk(p);
    if(d.isFile() && tsExts.includes(path.extname(p))) return [p];
    return [];
  });
}
function ensureFile(p, content){
  const dir = path.dirname(p);
  fs.mkdirSync(dir, {recursive:true});
  fs.writeFileSync(p, content, 'utf8');
}
let created=0, checked=0;
for(const file of walk(ROOT)){
  const text = fs.readFileSync(file,'utf8');
  let m;
  while((m=re.exec(text))){
    const spec = m[1]||m[2];
    if(!spec || !spec.startsWith('.')) continue;
    const abs = path.resolve(path.dirname(file), spec);
    const has = tsExts.some(ext=>fs.existsSync(abs+ext)) || fs.existsSync(path.join(abs,'index.ts'));
    if(has){ checked++; continue; }
    const stubPath = abs + '.ts';
    const content = "/* AUTO-STUB by MANU */\nexport default {};\nexport const __manu_stub = true;\n";
    if(write){ ensureFile(stubPath, content); created++; console.log('[STUB] created', path.relative(ROOT, stubPath)); }
    else { console.log('[DRY][STUB] would create', path.relative(ROOT, stubPath)); }
  }
}
console.log(`[manu-stubs] checked=${checked} created=${created}`);
