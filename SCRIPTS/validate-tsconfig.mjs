#!/usr/bin/env node
// Verifica outDir y rootDir
import fs from 'node:fs';
const p = 'services/api-server/tsconfig.json';
if (!fs.existsSync(p)) { console.error('[CRIT] Falta', p); process.exit(1); }
const ts = JSON.parse(fs.readFileSync(p,'utf8'));
const co = ts.compilerOptions || {};
if (co.outDir !== './dist' || co.rootDir !== './src') {
  console.error('[CRIT] tsconfig: se espera outDir="./dist" y rootDir="./src"');
  process.exit(1);
}
console.log('[OK] tsconfig correcto');
