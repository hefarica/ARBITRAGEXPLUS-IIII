#!/usr/bin/env node
// Busca app.listen host 0.0.0.0 y port 3000
import fs from 'node:fs';
import path from 'node:path';
const candidates = [
  'services/api-server/src/index.ts',
  'services/api-server/src/server.ts'
].filter(fs.existsSync);

if (!candidates.length) { console.error('[CRIT] No se encontró index.ts ni server.ts'); process.exit(1); }

let ok=false;
for (const f of candidates) {
  const t = fs.readFileSync(f,'utf8');
  if (/0\.0\.0\.0/.test(t) && /3000/.test(t) && /listen\s*\(/.test(t)) ok=true;
}
if (!ok) {
  console.error('[CRIT] El servidor no escucha en 0.0.0.0:3000. Ajusta app.listen({ port:3000, host:"0.0.0.0" })');
  process.exit(1);
}
console.log('[OK] Servidor escucha en 0.0.0.0:3000');
