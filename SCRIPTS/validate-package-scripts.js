#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

function checkPkg(p) {
  if (!fs.existsSync(p)) {
    console.warn(`⚠️  No existe ${p} (se omite)`);
    return true;
  }
  const pkg = JSON.parse(fs.readFileSync(p, 'utf-8'));
  const scripts = (pkg && pkg.scripts) || {};
  let ok = true;
  if (!scripts.build) { console.error('❌ Falta script "build"'); ok=false; }
  if (!scripts.start) { console.error('❌ Falta script "start"'); ok=false; }
  if (!ok) process.exit(1);
  console.log('✅ package.json scripts OK');
  return true;
}

checkPkg('package.json');
// adicionalmente, si hay un package.json en services/api-server/
if (fs.existsSync('services/api-server/package.json')) {
  checkPkg('services/api-server/package.json');
}
