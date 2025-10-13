#!/usr/bin/env node
// Verifica scripts de package.json
import fs from 'node:fs';
const pj = JSON.parse(fs.readFileSync('package.json','utf8'));
const scripts = pj.scripts || {};
let ok = true;
for (const need of ['build','start']) {
  if (!scripts[need]) { console.error('[CRIT] Falta script', need, 'en package.json'); ok=false; }
}
if (!ok) process.exit(1);
console.log('[OK] package.json scripts presentes');
