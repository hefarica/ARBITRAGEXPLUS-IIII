/**
 * Valida que fly.toml tenga claves mínimas: app y http_service.internal_port
 * No usa dependencias externas. Parsing simplificado.
 */
const fs = require('fs');
const path = require('path');

function fail(msg) { console.error('[CRIT]', msg); process.exit(1); }

const flyPath = path.resolve(process.cwd(), 'fly.toml');
if (!fs.existsSync(flyPath)) fail('No existe fly.toml en la raíz');

const txt = fs.readFileSync(flyPath, 'utf8');
const appMatch = txt.match(/\bapp\s*=\s*"(.*?)"/i);
const portMatch = txt.match(/\[http_service\][\s\S]*?internal_port\s*=\s*(\d+)/i);

if (!appMatch) fail('fly.toml: falta clave app = "..."');
if (!portMatch) fail('fly.toml: falta http_service.internal_port');

console.log('[OK] check_fly_config: app="%s", internal_port=%s', appMatch[1], portMatch[1]);
