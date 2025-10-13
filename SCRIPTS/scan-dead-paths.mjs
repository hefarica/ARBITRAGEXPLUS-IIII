#!/usr/bin/env node
// Escaneo de imports en TS para rutas muertas (no exige .js)
import fs from 'node:fs';
import path from 'node:path';

const exts = ['.ts', '.tsx', '.js', '.mjs', '.cjs', '.d.ts', '/index.ts', '/index.js'];
const SRC = 'services/api-server/src';

function listFiles(dir) {
  let out = [];
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) out = out.concat(listFiles(p));
    else if (p.endsWith('.ts') || p.endsWith('.tsx')) out.push(p);
  }
  return out;
}

function resolveImport(baseFile, target) {
  if (!target.startsWith('.') && !target.startsWith('/')) return true; // paquete npm
  const baseDir = path.dirname(baseFile);
  for (const e of exts) {
    const p = path.resolve(baseDir, target + e);
    if (fs.existsSync(p)) return true;
  }
  return false;
}

let crit = [];
const files = fs.existsSync(SRC) ? listFiles(SRC) : [];
for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');
  const re = /from\s+['\"]([^'\"]+)['\"]/g;
  let m;
  while ((m = re.exec(content))) {
    const imp = m[1];
    if (!resolveImport(f, imp)) {
      crit.push(`${f} → ${imp}`);
    }
  }
}

if (crit.length) {
  console.error('[CRIT] Imports/rutas inexistentes:');
  for (const c of crit) console.error(' -', c);
  process.exit(1);
}
console.log('[OK] No se detectaron rutas muertas');
