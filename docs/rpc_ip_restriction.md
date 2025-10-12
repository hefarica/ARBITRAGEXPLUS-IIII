# Restricción IP RPC

## sec-006: Restricción IP RPC

**Descripción:** Lista blanca de IPs para RPCs y Redis/DB.

**Prioridad:** P0

**Criterios de Aceptación (CA):** RPCs solo aceptan IPs del BFF/Runner.

**Evidencia/Validación (EV):** Intentos externos bloqueados.

**Pasos para la implementación (manual/infraestructura):**

1.  **Identificar IPs de origen:** Determinar las direcciones IP estáticas o rangos de IP de los servicios que necesitan acceder a los endpoints RPC (BFF, Runners, etc.). En entornos de nube, esto a menudo implica configurar IPs elásticas o gateways NAT.
2.  **Configurar listas blancas en proveedores RPC:** Utilizar las consolas o APIs de los proveedores de nodos RPC (ej. Alchemy, Infura, QuickNode) para configurar listas blancas de IP. Solo las IPs especificadas podrán realizar solicitudes a los endpoints RPC.
3.  **Configurar firewalls para Redis/DB:** Para las bases de datos (PostgreSQL) y Redis, configurar las reglas de firewall (ej. Security Groups en AWS, Firewall Rules en GCP, Network Security Groups en Azure) para permitir el tráfico solo desde las IPs de los servicios autorizados (BFF, servicios de backend).
4.  **Monitoreo y alertas:** Implementar monitoreo para detectar intentos de acceso no autorizados a los endpoints RPC, Redis o la base de datos. Configurar alertas para notificar al equipo de seguridad sobre cualquier actividad sospechosa.
5.  **Documentación:** Mantener un registro actualizado de las IPs autorizadas y los procedimientos para modificarlas.

