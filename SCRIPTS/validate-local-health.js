#!/usr/bin/env node
/**
 * VALIDACIÓN LOCAL DEL SERVICIO
 * Verifica que el API server funcione localmente
 */

const { spawn } = require('child_process');
const http = require('http');

console.log('🏥 INICIANDO VALIDACIÓN LOCAL DE HEALTH CHECK...\n');

let serverProcess = null;

const startLocalServer = () => {
  return new Promise((resolve, reject) => {
    console.log('🔧 Compilando y ejecutando servidor local...');

    const buildProcess = spawn('npm', ['run', 'build'], {
      cwd: 'services/api-server',
      stdio: 'pipe'
    });

    buildProcess.on('close', (code) => {
      if (code !== 0) {
        reject(new Error('Build failed'));
        return;
      }

      serverProcess = spawn('npm', ['start'], {
        cwd: 'services/api-server',
        stdio: 'pipe'
      });

      setTimeout(() => resolve(), 3000);
    });

    buildProcess.on('error', reject);
  });
};

const checkHealthEndpoint = () => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/health',
      method: 'GET',
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const json = JSON.parse(data);
            if (json.status === 'ok') {
              resolve(json);
            } else {
              reject(new Error(`Health check returned invalid status: ${json.status}`));
            }
          } catch (e) {
            reject(new Error('Invalid JSON response from health check'));
          }
        } else {
          reject(new Error(`Health check returned status code: ${res.statusCode}`));
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Health check timeout')); });
    req.end();
  });
};

const cleanup = () => {
  if (serverProcess) {
    serverProcess.kill();
    console.log('🛑 Servidor local detenido');
  }
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

(async () => {
  try {
    await startLocalServer();
    console.log('✅ Servidor local iniciado');
    const health = await checkHealthEndpoint();
    console.log('✅ Health check local exitoso:', health);
    console.log('\n' + '='.repeat(60));
    console.log('🎯 VALIDACIÓN LOCAL COMPLETADA: Servidor funciona correctamente');
    console.log('✅ Puedes proceder con el despliegue a producción');
    cleanup();
  } catch (error) {
    console.error('🚨 ERROR EN VALIDACIÓN LOCAL:', error.message);
    cleanup();
    process.exit(1);
  }
})();
