#!/usr/bin/env node
// Resumen de cambios para trazabilidad
import { execSync } from 'node:child_process';
try {
  const range = process.env.GITHUB_SHA ? 'HEAD~1..HEAD' : 'HEAD';
  const out = execSync(`git diff --name-status ${range}`, { stdio: ['ignore','pipe','pipe'] }).toString();
  console.log('Changed files since last commit:');
  console.log(out || '(no changes)');
} catch (e) {
  console.log('(git diff no disponible en entorno actual)');
}
