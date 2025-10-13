/**
 * Verifica que existan los paths críticos definidos en expected-structure.json
 * Falla con código distinto de 0 si falta algo.
 */
const fs = require('fs');
const path = require('path');

function fail(msg) { console.error('[CRIT]', msg); process.exit(1); }

const cfgPath = path.resolve(process.cwd(), 'SCRIPTS/expected-structure.json');
if (!fs.existsSync(cfgPath)) fail('Falta SCRIPTS/expected-structure.json');

const expected = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const missing = [];
(expected.requiredPaths || []).forEach(p => {
  const full = path.resolve(process.cwd(), p);
  if (!fs.existsSync(full)) missing.push(p);
});

if (missing.length) fail('FALTAN paths críticos:\n - ' + missing.join('\n - '));
console.log('[OK] verify-structure: estructura mínima presente');
