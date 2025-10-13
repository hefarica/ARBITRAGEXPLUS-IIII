#!/usr/bin/env node
// Validación estricta de fly.toml (fix para error 'Config.app of type string')
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve('fly.toml');
if (!fs.existsSync(file)) {
  console.error('[CRIT] fly.toml no existe en la raíz');
  process.exit(1);
}
const raw = fs.readFileSync(file, 'utf8');

// TOML muy simple (sin deps): buscamos líneas clave
const appLine = raw.split(/\r?\n/).find(l => /^\s*app\s*=\s*/.test(l));
if (!appLine) {
  console.error('[CRIT] fly.toml: falta clave app = "<string>"');
  process.exit(1);
}
const m = appLine.match(/app\s*=\s*"([^"]+)"/);
if (!m) {
  console.error('[CRIT] fly.toml: el campo app debe ser string, p.ej. app = "arbitragexplus-api"');
  process.exit(1);
}
const appName = m[1];
if (!/^[a-z0-9-]+$/.test(appName)) {
  console.error('[WARN] fly.toml: nombre de app con caracteres no recomendados:', appName);
}

const hasHttp = /\[http_service\]/.test(raw);
if (!hasHttp) {
  console.error('[CRIT] fly.toml: falta bloque [http_service]');
  process.exit(1);
}
const hasPort = /internal_port\s*=\s*3000/.test(raw);
if (!hasPort) {
  console.error('[CRIT] fly.toml: defina internal_port = 3000');
  process.exit(1);
}

console.log('[OK] fly.toml válido → app =', appName);
