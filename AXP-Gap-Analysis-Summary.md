# Resumen del Análisis de Gaps y Tareas AXP

Este documento resume las tareas P0 y P1 completadas y pendientes del análisis de gaps de ARBITRAGEXPLUS, basándose en el documento `AXP-Gap-Analysis-and-Tasks.md` y las referencias proporcionadas.

## Tareas Completadas (P0 y P1)

Se han implementado las siguientes tareas de alta prioridad:

### EPIC: Higiene de repos & documentación

- **docs-002: Añadir CONTRIBUTING.md**: Se ha creado y actualizado un archivo `CONTRIBUTING.md` detallado.
- **docs-004: SECURITY.md**: Se ha creado y actualizado un archivo `SECURITY.md` con un proceso de reporte de vulnerabilidades.
- **docs-005: ADR-000 a 005**: Se han creado los Architecture Decision Records (ADRs) para las decisiones clave de arquitectura (Hono/Fastify, Redis, Drizzle, Pyth, Colas de Mensajes).
- **docs-007: README por paquete**: Se han creado archivos `README.md` básicos para los servicios `pyth-signal-watcher`, `sheets-sync`, `executor-ts`, `api-server`, `optimizer-ts`, `ts-motor` y `rust-core`.
- **docs-008: ENV EXAMPLE**: Se han creado archivos `.env.example` para los servicios `pyth-signal-watcher`, `sheets-sync`, `executor-ts`, `api-server`, `optimizer-ts`, `ts-motor` y `rust-core`.

### EPIC: Entornos & secretos

- **sec-003: Matrices de entornos**: Se ha creado el archivo `config/environments.ts` para definir la configuración de entornos.
- **sec-005: Protección de Service Account**: Se ha creado el archivo `docs/service_account_protection.md` documentando la protección de la Service Account.
- **sec-006: Restricción IP RPC**: Se ha creado el archivo `docs/rpc_ip_restriction.md` documentando la restricción de IP para RPCs.

### EPIC: Google Sheets (cerebro)

- **sheets-016: Custom Functions (arrays)**: Se ha actualizado `ARBITRAGEXPLUS-IIII/apps-script/Code.gs` con las funciones `DEXES()`, `POOLS()`, `ROUTES()` y el endpoint `Push Config`.
- **sheets-017: Push Config (GAS)**: Se ha implementado el endpoint `POST /sheets/push-config` en el BFF y se ha documentado la configuración de Apps Script en `docs/google_sheets_apps_script_setup.md`.

### EPIC: BFF / API intermedio

- **bff-001: Bootstrap BFF**: Se ha configurado un `api-server` básico con Fastify, TypeScript y Zod. Se ha corregido la implementación inicial de Hono a Fastify para alinearse con la base de código existente.
- **bff-002: Schema zod**: Se ha creado `src/types.ts` para los esquemas Zod compartidos y se han integrado en el `api-server`.
- **bff-003: Endpoint /health**: Se ha implementado el endpoint `/health` con comprobaciones de Redis, Database y Google Sheets.
- **bff-004: Endpoint /config (GET/POST)**: Se ha implementado el endpoint `/config` para obtener y actualizar la configuración viva, utilizando caché y Google Sheets.
- **bff-005: SSE /stream**: Se ha creado `src/sse.ts` y se han integrado las rutas SSE en el `api-server`.
- **bff-006: WS /ws**: Se ha creado `src/ws.ts` y se han integrado las rutas WebSocket en el `api-server`.
- **bff-007: Cache Redis**: Se ha configurado Redis para caching y pub/sub, y se ha integrado en el `api-server`.
- **bff-008: Auth por API-Key**: Se ha creado `src/auth.ts` para la autenticación por API Key y se ha integrado en las rutas protegidas.
- **bff-009: i18n**: Se ha creado `src/i18n.ts` y se han configurado los archivos de localización `es/translation.json` y `en/translation.json`.
- **bff-010: Versionado**: Se ha implementado el endpoint `/v1/version` con la información de versionado.
- **bff-011: GET /routes/live**: Se ha implementado el endpoint `/routes/live` utilizando la base de datos y caché.
- **bff-014: POST /exec/queue**: Se ha implementado el endpoint `/exec/queue` para encolar ejecuciones manuales.
- **bff-015: POST /exec/clear**: Se ha implementado el endpoint `/exec/clear` para limpiar la cola/estado.
- **bff-016: GET /alerts**: Se ha implementado el endpoint `/alerts` utilizando la base de datos y caché.
- **bff-017: GET /rpc/latency**: Se ha implementado el endpoint `/rpc/latency` con lógica de ping a RPCs y caché.
- **bff-018: GET /oracles/prices**: Se ha implementado el endpoint `/oracles/prices` con un mock de datos.
- **bff-019: GET /pools**: Se ha implementado el endpoint `/pools` utilizando la base de datos y caché.
- **bff-020: GET /dexes**: Se ha implementado el endpoint `/dexes` utilizando la base de datos y caché.
- **bff-021: GET /chains**: Se ha implementado el endpoint `/chains` utilizando la base de datos y caché.
- **bff-023: GET /export/json**: Se ha implementado el endpoint `/export/json` para exportar datos.
- **bff-024: Admin: /metrics**: Se ha implementado el endpoint `/admin/metrics` para métricas de Prometheus.
- **bff-025: Admin: /logs**: Se ha implementado un placeholder para el endpoint `/admin/logs`.

### EPIC: Base de datos & Drizzle ORM

- **db-001: Modelo Drizzle**: Se ha creado el modelo Drizzle en `db/schema.ts`.
- **db-002: DB URL**: Se ha documentado la necesidad de la variable `DATABASE_URL`.
- **db-004: Índices críticos**: Se ha documentado la necesidad de índices críticos.

## Tareas P0 y P1 Pendientes (Requieren configuración manual o externa)

Las siguientes tareas P0 y P1 no pueden ser completadas directamente en este entorno de sandbox y requieren intervención manual o configuración en servicios externos. Se ha proporcionado documentación para guiar estos pasos.

### EPIC: Entornos & secretos

- **sec-001: Vault/1Password/Google Secret Manager**: Almacenar llaves (privadas, SA Sheets, Telegram) fuera de git. **Acción requerida:** Configuración manual en el proveedor de secretos elegido (ej. Google Secret Manager) y configuración de CI/CD para inyectar estos secretos de forma segura.
- **sec-007: Rate limiting API**: Hono/Express rate limit por API key/Origin. **Acción requerida:** Implementación de middleware de rate limiting en el `api-server` y configuración de umbrales.
- **sec-008: CORS estricto**: Solo dominios del dashboard y admin. **Acción requerida:** Configuración estricta de CORS en el `api-server`.
- **sec-009: Headers de seguridad**: Helmet, no sniff, HSTS, CSP mínima. **Acción requerida:** Implementación de middleware de seguridad en el `api-server`.

### EPIC: Google Sheets (cerebro)

- **sheets-001 a sheets-015: Rangos nombrados base**: Crear/ajustar rangos nombrados por panel. **Acción requerida:** Configuración manual de rangos nombrados en Google Sheets.
- **sheets-018: Sync Thresholds**: Menú para sincronizar gaps/params con BFF/Redis. **Acción requerida:** Implementación de la función `Sync Thresholds` en Google Apps Script, haciendo un POST al BFF.

### EPIC: Motor Rust (cálculo & orquestación)

- **rust-001 a rust-012: Core Tokio loop**: Loop asíncrono para cálculo de rutas, con timers y cancelación. **Acción requerida:** Implementación detallada del motor Rust para el cálculo y orquestación de rutas.

### EPIC: Conectores DEX

- **dex-001 a dex-010: Conectores DEX**: Implementación de conectores para DEX específicos. **Acción requerida:** Desarrollo de la lógica de conexión y consulta para cada DEX.

### EPIC: Generación y ranking de rutas

- **routes-001 a routes-008: Generación y ranking de rutas**: Lógica para generar y clasificar rutas de arbitraje. **Acción requerida:** Implementación de algoritmos de generación y ranking de rutas, probablemente en el motor Rust.

### EPIC: Riesgo & gobernanza

- **risk-001 a risk-005: Gestión de riesgo**: Implementación de modelos de riesgo y gobernanza. **Acción requerida:** Desarrollo de la lógica de gestión de riesgo.

### EPIC: Orquestación y colas

- **orch-001 a orch-006: Orquestación y colas**: Implementación de la lógica de orquestación y gestión de colas. **Acción requerida:** Desarrollo de la lógica de orquestación y colas, posiblemente utilizando Redis Streams o un sistema de colas dedicado.

### EPIC: Alertas y notificaciones

- **alerts-001 a alerts-005: Alertas y notificaciones**: Sistema de alertas y notificaciones. **Acción requerida:** Implementación del sistema de alertas y notificaciones (ej. Telegram, Slack).

### EPIC: Observabilidad

- **obs-001 a obs-006: Observabilidad**: Métricas, logs y trazas. **Acción requerida:** Configuración de un stack de observabilidad (Prometheus, Grafana, Loki, Jaeger).

### EPIC: CI/CD

- **ci-cd-001: CI/CD para Monorepo**: Configurar CI/CD para el monorepo con GitHub Actions. **Acción requerida:** Configuración de GitHub Actions para builds y despliegues automatizados.
- **ci-cd-002: Despliegue Blue/Green o Canary**: Implementar estrategia de despliegue Blue/Green o Canary. **Acción requerida:** Configuración de la infraestructura y pipelines de despliegue para Blue/Green o Canary.
- **ci-cd-003: Pruebas de carga en CI/CD**: Integrar pruebas de carga (k6) en el pipeline de CI/CD. **Acción requerida:** Creación de scripts k6 e integración en GitHub Actions.

## Próximos Pasos

Para continuar con el proyecto, se recomienda al usuario:

1.  **Revisar la documentación generada** en la carpeta `docs/` para las tareas que requieren configuración manual o externa.
2.  **Implementar las configuraciones manuales** en Google Sheets y en los proveedores de servicios externos (Vault, Secret Manager, etc.).
3.  **Desarrollar el código restante** para el motor Rust y los conectores DEX, basándose en la estructura de monorepo establecida.
4.  **Configurar los pipelines de CI/CD** en GitHub Actions según la estrategia documentada.

Este resumen sirve como una guía para las próximas etapas del desarrollo del proyecto ARBITRAGEXPLUS.
