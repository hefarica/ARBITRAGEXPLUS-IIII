#!/usr/bin/env node
const fs = require('fs');

const p = 'fly.toml';
if (!fs.existsSync(p)) {
  console.error('❌ No existe fly.toml en la raíz');
  process.exit(1);
}
const t = fs.readFileSync(p, 'utf-8');

function has(re, msg) {
  if (!re.test(t)) {
    console.error(`❌ fly.toml inválido: falta ${msg}`);
    process.exit(1);
  }
}

has(/^\s*app\s*=\s*".+?"\s*$/m, 'app="<nombre>"');
has(/\[http_service\]/m, '[http_service]');
has(/internal_port\s*=\s*3000/m, 'http_service.internal_port=3000');

console.log('✅ fly.toml con claves mínimas OK');
