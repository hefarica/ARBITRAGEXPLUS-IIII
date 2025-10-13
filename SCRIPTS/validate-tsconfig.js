/**
 * Verifica tsconfig en services/api-server/ con rootDir/src y outDir/dist
 */
const fs = require('fs');
const path = require('path');

function fail(msg) { console.error('[CRIT]', msg); process.exit(1); }

const tsPath = path.resolve(process.cwd(), 'services/api-server/tsconfig.json');
if (!fs.existsSync(tsPath)) fail('No existe services/api-server/tsconfig.json');

const ts = JSON.parse(fs.readFileSync(tsPath, 'utf8'));
const co = ts.compilerOptions || {};
if (co.rootDir !== './src') fail('tsconfig: rootDir debe ser "./src"');
if (co.outDir !== './dist') fail('tsconfig: outDir debe ser "./dist"');

console.log('[OK] validate-tsconfig: rootDir=%s, outDir=%s', co.rootDir, co.outDir);
