#!/usr/bin/env node
const fs = require('fs');

const p = 'services/api-server/src/index.ts';
if (!fs.existsSync(p)) {
  console.error(`❌ No existe ${p}`);
  process.exit(1);
}
const t = fs.readFileSync(p, 'utf-8');
const okHost = t.includes("host: '0.0.0.0'") or t.includes('host: "0.0.0.0"');
const okPort = t.includes('port: 3000');
if (!okHost || !okPort) {
  console.error('❌ index.ts debe escuchar en host 0.0.0.0 y port 3000');
  process.exit(1);
}
console.log('✅ index.ts listen correcto');
