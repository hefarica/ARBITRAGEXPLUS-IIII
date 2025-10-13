/**
 * Registra los archivos cambiados en el último push
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

try {
  let out = '';
  try {
    out = execSync('git diff --name-status HEAD~1..HEAD', { encoding: 'utf8' });
  } catch (_) {
    // fallback para primer commit en branch
    out = execSync('git ls-files', { encoding: 'utf8' });
  }
  const stamp = new Date().toISOString();
  const body = `# Changed files\n\nTimestamp: ${stamp}\n\n` + out;
  fs.writeFileSync(path.resolve(process.cwd(), 'changed-files.txt'), body, 'utf8');
  console.log('[OK] changed-files: listado generado');
} catch (err) {
  console.error('[WARN] changed-files: no se pudo generar listado:', String(err));
  process.exit(0); // no crítico
}
