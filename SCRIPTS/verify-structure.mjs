#!/usr/bin/env node
// Verifica presencia mínima de estructura y archivos clave
import fs from 'node:fs';
const required = [
  'fly.toml',
  'services/api-server/src',
  'services/api-server/tsconfig.json'
];
let ok = true;
for (const p of required) {
  if (!fs.existsSync(p)) { console.error('[CRIT] Falta:', p); ok = false; }
}
if (!ok) process.exit(1);
console.log('[OK] verify-structure: estructura mínima presente');
