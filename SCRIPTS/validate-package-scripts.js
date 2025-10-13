/**
 * Confirma scripts build/start en services/api-server/package.json
 */
const fs = require('fs');
const path = require('path');

function fail(msg) { console.error('[CRIT]', msg); process.exit(1); }

const pkgPath = path.resolve(process.cwd(), 'services/api-server/package.json');
if (!fs.existsSync(pkgPath)) fail('No existe services/api-server/package.json');

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const scripts = pkg.scripts || {};
if (!scripts.build) fail('package.json: falta script "build" en services/api-server');
if (!scripts.start) fail('package.json: falta script "start" en services/api-server');

console.log('[OK] validate-package-scripts: build/start definidos');
