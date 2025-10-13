#!/usr/bin/env node
// Pequeño sumario de paths clave
import fs from 'node:fs';
const paths = ['fly.toml','services/api-server/src','services/api-server/tsconfig.json'];
for (const p of paths) console.log(fs.existsSync(p) ? `[OK] ${p}` : `[MISS] ${p}`);
