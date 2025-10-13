/**
 * Busca en index.ts al menos '0.0.0.0' y puerto 3000
 */
const fs = require('fs');
const path = require('path');

function fail(msg) { console.error('[CRIT]', msg); process.exit(1); }

const idxPath = path.resolve(process.cwd(), 'services/api-server/src/index.ts');
if (!fs.existsSync(idxPath)) fail('No existe services/api-server/src/index.ts');

const txt = fs.readFileSync(idxPath, 'utf8');
if (!/0\.0\.0\.0/.test(txt)) fail('index.ts: el host debe ser "0.0.0.0"');
if (!/port\s*:\s*3000/.test(txt)) fail('index.ts: el puerto debe ser 3000');

console.log('[OK] validate-index-listen: host=0.0.0.0, port=3000 detectados');
