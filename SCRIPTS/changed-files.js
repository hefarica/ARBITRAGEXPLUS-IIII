#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');

function safe(cmd) {
  try { return execSync(cmd, { encoding: 'utf-8' }).trim(); }
  catch (e) { return ''; }
}

let base = process.env.GITHUB_BASE_REF ? `origin/${process.env.GITHUB_BASE_REF}` : '';
if (!base) {
  // fallback: previous commit
  base = 'HEAD^';
}
const head = 'HEAD';

let diff = '';
try {
  diff = execSync(`git diff --name-status ${base} ${head}`, { encoding: 'utf-8' });
} catch (e) {
  diff = execSync(`git diff --name-status`, { encoding: 'utf-8' });
}

if (!diff) diff = '(no hay cambios detectados)';

fs.writeFileSync('changed-files.txt', diff, 'utf-8');
console.log('✅ changed-files.txt generado');
console.log(diff);
