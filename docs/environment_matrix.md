# Matrices de Entornos

## sec-003: Matrices de entornos

**Descripción:** Definir `dev/stage/prod` y flag `SAFE_MODE`.

**Prioridad:** P1

**Criterios de Aceptación (CA):** Despliegue diferenciado por env.

**Evidencia/Validación (EV):** Build tags reflejan el entorno.

**Pasos para la implementación:**

1.  **Definir variables de entorno por ambiente:** Crear archivos `.env.<environment>` (ej. `.env.development`, `.env.staging`, `.env.production`) para cada servicio que requiera configuración específica por entorno. Estos archivos deben contener variables como `NODE_ENV`, `API_URL`, `DATABASE_URL`, `REDIS_URL`, etc.
2.  **Implementar lógica de carga de entorno:** En cada servicio, cargar las variables de entorno adecuadas según el `NODE_ENV` o una variable similar. Esto se puede hacer con librerías como `dotenv` o con la configuración de la plataforma de despliegue.
3.  **Introducir `SAFE_MODE`:** Añadir una variable de entorno `SAFE_MODE` (booleana) que, cuando esté activa, deshabilite funcionalidades críticas o sensibles (ej. ejecuciones en vivo, operaciones de escritura en la blockchain). Esto es útil para entornos de desarrollo, pruebas o para situaciones de emergencia en producción.
4.  **Configurar pipelines de CI/CD para despliegues por entorno:** Asegurarse de que los pipelines de CI/CD puedan desplegar la aplicación en diferentes entornos, inyectando las variables de entorno correctas para cada uno. Esto puede implicar el uso de diferentes ramas (ej. `main` para producción, `develop` para staging) o tags para disparar despliegues específicos.
5.  **Verificación en tiempo de ejecución:** Implementar endpoints de `/health` o `/info` que expongan el entorno actual y el estado de `SAFE_MODE` (sin exponer secretos) para verificar que la configuración es correcta.
6.  **Documentar:** Crear un runbook detallado sobre cómo configurar y desplegar en cada entorno, incluyendo cómo activar o desactivar `SAFE_MODE`.


