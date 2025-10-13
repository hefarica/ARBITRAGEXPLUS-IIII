/**
 * Escanea imports/require relativos y verifica que los archivos existan.
 * Soporta .ts/.tsx/.js con resolución básica e index.*
 */
const fs = require('fs');
const path = require('path');

function fail(msg) { console.error('[CRIT]', msg); process.exit(1); }

function listFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(p));
    else if (/\.(ts|tsx|js)$/.test(entry.name)) out.push(p);
  }
  return out;
}

function resolveImport(baseFile, rel) {
  const baseDir = path.dirname(baseFile);
  const target = path.resolve(baseDir, rel);
  const candidates = [
    target,
    target + '.ts',
    target + '.tsx',
    target + '.js',
    path.join(target, 'index.ts'),
    path.join(target, 'index.tsx'),
    path.join(target, 'index.js'),
  ];
  return candidates.find(fs.existsSync);
}

const projectRoot = process.cwd();
const srcRoot = path.resolve(projectRoot, 'services/api-server/src');
if (!fs.existsSync(srcRoot)) fail('No existe services/api-server/src');

const files = listFiles(srcRoot);
let dead = [];
const importRe = /(?:import\s+.*?from\s+['"](.+?)['"]|require\(\s*['"](.+?)['"]\s*\))/g;

for (const f of files) {
  const txt = fs.readFileSync(f, 'utf8');
  let m;
  while ((m = importRe.exec(txt))) {
    const rel = m[1] || m[2];
    if (!rel || !rel.startsWith('.')) continue; // solo relativos
    const resolved = resolveImport(f, rel);
    if (!resolved) dead.push({ file: f, import: rel });
  }
}

if (dead.length) {
  console.error('[CRIT] Imports/rutas inexistentes:');
  dead.forEach(d => console.error(' -', d.file, '→', d.import));
  process.exit(1);
}
console.log('[OK] scan-dead-paths: sin imports relativos rotos');
