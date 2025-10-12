# Protección de Service Account

## sec-005: Protección de Service Account

**Descripción:** Compartir solo con la hoja; OAuth scopes mínimos.

**Prioridad:** P1

**Criterios de Aceptación (CA):** SA con permisos Editor limitados.

**Evidencia/Validación (EV):** Auditoría IAM exportada.

**Pasos para la implementación (manual/infraestructura):**

1.  **Crear una Service Account dedicada:** En Google Cloud Platform (GCP), crear una Service Account específica para la integración con Google Sheets. Evitar reutilizar Service Accounts existentes.
2.  **Otorgar permisos mínimos:** Asignar a esta Service Account los roles de IAM con los permisos más restrictivos posibles. Para Google Sheets, esto generalmente significa el rol de "Editor de Hojas de Cálculo" o un rol personalizado que solo permita leer y escribir en las hojas específicas que el sistema necesita acceder. **Evitar el rol de "Propietario" o "Editor" a nivel de proyecto.**
3.  **Restringir acceso a la Service Account:** Limitar quién puede usar o impersonar esta Service Account. Idealmente, solo el entorno de ejecución del BFF (o el servicio que interactúa con Google Sheets) debería tener permiso para usarla.
4.  **Autenticación segura:** Utilizar la clave JSON de la Service Account de forma segura, almacenándola en un gestor de secretos (como se describe en `sec-001`) y nunca directamente en el código fuente o en el control de versiones.
5.  **Auditoría de IAM:** Realizar auditorías periódicas de los permisos de IAM para asegurar que la Service Account no haya adquirido permisos excesivos y que solo los usuarios y servicios autorizados puedan acceder a ella.
6.  **Rotación de claves:** Implementar una política de rotación regular para las claves de la Service Account, como se describe en `sec-004`.

