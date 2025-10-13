#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const exts = new Set(['.js','.ts','.tsx','.jsx','.json','.yml','.yaml']);
const ROOT = process.cwd();
const missing = [];

function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      if (['.git','node_modules','.github','.next','dist','build'].includes(f)) continue;
      walk(p);
    } else {
      const ext = path.extname(p);
      if (exts.has(ext)) scanFile(p);
    }
  }
}

function scanFile(p) {
  const txt = fs.readFileSync(p, 'utf-8');
  const regex = /(import|require)\s*(?:.*?from)?\s*['"](\.\/[^'"]+|..\/[^'"]+)['"]/g;
  let m;
  while ((m = regex.exec(txt))) {
    const rel = m[2];
    let target = path.resolve(path.dirname(p), rel);
    // try with common extensions
    const candidates = [target, target+'.ts', target+'.js', target+'.tsx', target+'.jsx', path.join(target,'index.ts'), path.join(target,'index.js')];
    const found = candidates.some(c => fs.existsSync(c));
    if (!found) {
      missing.push({ file:p, ref:rel });
    }
  }
}

walk(ROOT);
if (missing.length) {
  console.error('❌ Rutas referenciadas que no existen:');
  for (const m of missing) console.error(`  - ${m.file} -> ${m.ref}`);
  process.exit(1);
} else {
  console.log('✅ No se encontraron imports/paths rotos');
}
