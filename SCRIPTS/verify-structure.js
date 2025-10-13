#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const cfgPath = path.join('SCRIPTS', 'expected-structure.json');
if (!fs.existsSync(cfgPath)) {
  console.error(`❌ No existe ${cfgPath}`);
  process.exit(2);
}
const spec = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));

let ok = true;
for (const req of spec.required) {
  if (!fs.existsSync(req)) {
    console.error(`❌ FALTA: ${req}`);
    ok = false;
  } else {
    console.log(`✅ OK: ${req}`);
  }
}
for (const opt of spec.optional || []) {
  if (fs.existsSync(opt)) {
    console.log(`ℹ️  Optional presente: ${opt}`);
  }
}
if (!ok) {
  console.error("❌ Estructura incompleta. Abortando.");
  process.exit(1);
}
console.log("✅ Estructura válida");
