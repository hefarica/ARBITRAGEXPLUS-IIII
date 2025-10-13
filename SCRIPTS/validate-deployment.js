#!/usr/bin/env node
/**
 * VALIDACIÓN DE DESPLIEGUE EN PRODUCCIÓN CON RETRY LOGIC
 * Verifica que el deployment en Fly.io esté funcionando
 */

const { execSync } = require('child_process');

console.log('🌐 VALIDANDO DESPLIEGUE EN PRODUCCIÓN...\n');

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const checkProductionHealth = async (attempt = 1, maxAttempts = 15) => {
  const url = 'https://arbitragexplus-api.fly.dev/health';
  try {
    console.log(`🔍 Intento ${attempt}/${maxAttempts}: Verificando ${url}`);
    const result = execSync(`curl -s -f ${url}`, { encoding: 'utf8' });
    const data = JSON.parse(result);
    if (data.status === 'ok') {
      console.log('✅ HEALTH CHECK PRODUCCIÓN EXITOSO:', data);
      return true;
    } else {
      throw new Error(`Health check returned invalid status: ${data.status}`);
    }
  } catch (error) {
    if (attempt >= maxAttempts) {
      console.error(`🚨 HEALTH CHECK FALLÓ después de ${maxAttempts} intentos`);
      console.error('💡 POSIBLES CAUSAS:');
      console.error('   - El despliegue aún no está completo');
      console.error('   - Error en la configuración de Fly.io');
      console.error('   - La aplicación no se inició correctamente');
      console.error('   - Problemas de red o DNS');
      return false;
    }
    console.log(`⏳ Reintentando en 10 segundos... (${attempt}/${maxAttempts})`);
    await wait(10000);
    return checkProductionHealth(attempt + 1, maxAttempts);
  }
};

(async () => {
  console.log('🎯 INICIANDO VALIDACIÓN DE DESPLIEGUE EN PRODUCCIÓN');
  console.log('📋 Este proceso puede tomar hasta ~2.5 minutos...\n');
  const success = await checkProductionHealth();
  console.log('\n' + '='.repeat(60));
  if (success) {
    console.log('🎉 DESPLIEGUE VALIDADO EXITOSAMENTE');
    console.log('✅ La aplicación está funcionando en producción');
    console.log('✅ Health check responde correctamente');
  } else {
    console.error('❌ VALIDACIÓN FALLÓ');
    console.error('💡 ACCIÓN: revisar logs de Fly.io y configuración.');
    process.exit(1);
  }
})();
