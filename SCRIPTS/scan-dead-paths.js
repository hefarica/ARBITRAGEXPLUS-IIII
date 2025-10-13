#!/usr/bin/env node
/**
 * ESCÁNER DE IMPORTS ROTOS Y RUTAS INEXISTENTES
 * Previene deployments con dependencias rotas
 */

const fs = require('fs');
const path = require('path');

console.log('🔎 ESCANEANDO IMPORTS ROTOS Y RUTAS INEXISTENTES...\n');

function* walkDirectory(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== 'dist') {
        yield* walkDirectory(fullPath);
      }
    } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.js'))) {
      yield fullPath;
    }
  }
}

function resolveImport(baseDir, importPath) {
  // Paquetes npm (no relativos)
  if (!importPath.startsWith('.') && !importPath.startsWith('/')) return true;

  const clean = importPath.replace(/\.(js|ts)$/, '');
  const candidates = [
    path.resolve(baseDir, clean + '.ts'),
    path.resolve(baseDir, clean + '.js'),
    path.resolve(baseDir, clean, 'index.ts'),
    path.resolve(baseDir, clean, 'index.js'),
    path.resolve(baseDir, clean) // carpeta directa
  ];
  return candidates.find(p => fs.existsSync(p));
}

let hasErrors = false;
let errorCount = 0;

const target = 'services';
if (!fs.existsSync(target)) {
  console.error(`🚨 ERROR: el directorio '${target}' no existe. Verifica la estructura.`);
  process.exit(1);
}

for (const file of walkDirectory(target)) {
  try {
    const content = fs.readFileSync(file, 'utf8');
    const relImport = /(?:import\s+[^{][^'"]*?from\s*|require\()\s*['"](\.\.?\/[^'"]+)['"]/g;
    let m;
    while ((m = relImport.exec(content)) !== null) {
      const imp = m[1];
      const resolved = resolveImport(path.dirname(file), imp);
      if (!resolved) {
        console.error(`❌ IMPORT/REQUIRE ROTO en ${file}`);
        console.error(`   → No se encuentra: ${imp}`);
        hasErrors = true;
        errorCount++;
      }
    }
  } catch (e) {
    console.error(`⚠️ Error leyendo ${file}: ${e.message}`);
  }
}

console.log('\n' + '='.repeat(60));
if (hasErrors) {
  console.error(`🚨 Se encontraron ${errorCount} imports/requires rotos`);
  process.exit(1);
} else {
  console.log('✅ No se encontraron imports/requires rotos');
}
