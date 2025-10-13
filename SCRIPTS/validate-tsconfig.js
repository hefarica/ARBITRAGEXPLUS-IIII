#!/usr/bin/env node
const fs = require('fs');

const p = 'services/api-server/tsconfig.json';
if (!fs.existsSync(p)) {
  console.error(`❌ No existe ${p}`);
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(p, 'utf-8'));
const co = cfg.compilerOptions || {};

if (co.outDir !== './dist') {
  console.error('❌ tsconfig: "outDir" debe ser "./dist"');
  process.exit(1);
}
if (co.rootDir !== './src') {
  console.error('❌ tsconfig: "rootDir" debe ser "./src"');
  process.exit(1);
}
console.log('✅ tsconfig.json válido');
