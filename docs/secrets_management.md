# Gestión de Secretos

## sec-001: Vault/1Password/Google Secret Manager

**Descripción:** Almacenar llaves (privadas, SA Sheets, Telegram) fuera de git.

**Prioridad:** P0

**Criterios de Aceptación (CA):** Secrets cargados vía CI a entornos.

**Evidencia/Validación (EV):** Prueba: variables no presentes en commits.

**Pasos para la implementación (manual/infraestructura):**

1.  **Elegir un proveedor de secretos:** Se recomienda utilizar Google Secret Manager para proyectos en Google Cloud, AWS Secrets Manager para AWS, o HashiCorp Vault para una solución auto-gestionada. Para equipos pequeños, 1Password Connect puede ser una opción.
2.  **Configurar el acceso:** Asegurarse de que el CI/CD tenga los permisos necesarios para acceder a los secretos en el proveedor elegido. Esto generalmente implica configurar Service Accounts o roles IAM con permisos de solo lectura para los secretos.
3.  **Migrar secretos existentes:** Mover todas las claves privadas, credenciales de Service Accounts (para Google Sheets, por ejemplo), tokens de API (Telegram, etc.) del `.env.example` o cualquier otro lugar en el repositorio a la bóveda de secretos.
4.  **Actualizar pipelines de CI/CD:** Modificar los scripts de CI/CD para que inyecten los secretos como variables de entorno en tiempo de ejecución, antes de que las aplicaciones se construyan o desplieguen. **Nunca** deben ser escritos en el disco o persistidos en logs.
5.  **Eliminar secretos de Git:** Una vez que los secretos estén almacenados de forma segura y el CI/CD esté configurado para inyectarlos, eliminar cualquier rastro de estos secretos del historial de Git (usando `git filter-repo` o `BFG Repo-Cleaner`) y del repositorio.

## sec-006: Restricción IP RPC

**Descripción:** Lista blanca de IPs para RPCs y Redis/DB.

**Prioridad:** P0

**Criterios de Aceptación (CA):** RPCs solo aceptan IPs del BFF/Runner.

**Evidencia/Validación (EV):** Intentos externos bloqueados.

**Pasos para la implementación (manual/infraestructura):**

1.  **Identificar IPs de origen:** Determinar las direcciones IP estáticas o rangos de IP de los servidores donde se ejecutarán el BFF y los runners (ejecutores de arbitraje).
2.  **Configurar firewalls/grupos de seguridad:** En el proveedor de la infraestructura (GCP, AWS, Azure, etc.), configurar las reglas de firewall o grupos de seguridad para las bases de datos (PostgreSQL), Redis y los endpoints RPC (Alchemy, Infura, etc.).
3.  **Restringir acceso:** Limitar el acceso a estos servicios únicamente a las IPs identificadas en el paso 1. Esto se aplica a los puertos relevantes (ej. 5432 para PostgreSQL, 6379 para Redis, 443/80 para RPCs).
4.  **Probar la configuración:** Intentar acceder a los servicios desde una IP no autorizada para verificar que el acceso está bloqueado. Verificar también que el BFF y los runners pueden conectarse correctamente.
5.  **Documentar:** Mantener un registro actualizado de las IPs autorizadas y las reglas de firewall en la documentación de operaciones (`ops/runbooks`).

