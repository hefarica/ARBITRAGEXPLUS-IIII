# API Server (BFF - Backend For Frontend)

Servicio de API de alto rendimiento para el frontend `alpha-flux-terminal` del proyecto ARBITRAGEXPLUS-IIII.

## Características

### 🚀 Alto Rendimiento
- **Event Loop Lag Monitoring**: Monitoreo continuo del lag del event loop (<5ms objetivo)
- **In-Memory Caching**: Caché LRU con TTL configurable para consultas frecuentes
- **Batch Database Writes**: Escrituras en lotes cada 300ms para optimizar throughput
- **Fast JSON Serialization**: Uso de `fast-json-stringify` para serialización optimizada
- **Connection Pooling**: Pool de conexiones PostgreSQL optimizado

### 🔒 Seguridad
- **JWT Authentication**: Autenticación basada en tokens JWT para endpoints sensibles
- **Rate Limiting**: Límite de 100 req/min por IP
- **CORS Configurable**: Control de acceso cross-origin
- **Input Validation**: Validación de esquemas con Zod

### 📊 Observabilidad
- **Health Checks**: Endpoints `/health`, `/health/ready`, `/health/live`
- **Metrics**: Métricas de memoria, event loop, pool de DB
- **Structured Logging**: Logs estructurados con Fastify logger
- **SSE Stats**: Estadísticas de clientes SSE conectados

### 🔄 Tiempo Real
- **Server-Sent Events (SSE)**: Stream de eventos en tiempo real
- **WebSocket Client**: Conexión persistente con `ts-motor`
- **Backpressure Management**: Gestión de presión en colas SSE
- **Auto-reconnect**: Reconexión automática con backoff exponencial

## Arquitectura

```
┌─────────────────┐
│ alpha-flux-
│ terminal        │
│ (Frontend)      │
└────────┬────────┘
         │ HTTP REST + SSE
         ▼
┌─────────────────┐
│ api-server      │◄────── WebSocket ──────┐
│ (BFF)           │                        │
└────────┬────────┘                        │
         │                          ┌──────┴──────┐
         │ SQL                      │ ts-motor    │
         ▼                          │ (Orquestador)│
┌─────────────────┐                └─────────────┘
│ PostgreSQL      │
│ (Neon/Supabase) │
└─────────────────┘
```

## Instalación

```bash
cd services/api-server
npm install
```

## Configuración

Copia `.env.example` a `.env` y configura las variables:

```env
# Puerto HTTP del BFF
API_PORT=7080

# WebSocket del ts-motor
TS_MOTOR_WS_URL=ws://127.0.0.1:7071

# Base de datos PostgreSQL
DATABASE_URL=postgresql://USER:PASS@HOST/DB?sslmode=require

# Seguridad
API_JWT_SECRET=your_secret_key_here
CORS_ORIGIN=http://localhost:3000

# Google Sheets (opcional)
GOOGLE_SERVICE_ACCOUNT_EMAIL=...
GOOGLE_SERVICE_ACCOUNT_KEY_BASE64=...
GSHEET_ID=...
```

## Uso

### Desarrollo

```bash
npm run dev
```

### Producción

```bash
npm run build
npm start
```

## Endpoints

### Health & Status

- `GET /health` - Estado completo del servicio
- `GET /health/ready` - Readiness probe (K8s)
- `GET /health/live` - Liveness probe (K8s)

### Routes

- `GET /routes?active=1` - Listar rutas (filtro opcional por estado)
- `GET /routes/top?limit=10` - Top rutas por prioridad
- `GET /routes/:routeId/evals?limit=100` - Evaluaciones de una ruta
- `GET /routes/:routeId/evals/latest` - Última evaluación de una ruta

### Executions

- `GET /executions?limit=50` - Historial de ejecuciones
- `GET /executions/:routeId?limit=20` - Ejecuciones de una ruta
- `POST /exec` (auth) - Solicitar ejecución manual

### Configuration

- `GET /config` - Obtener configuración
- `PUT /config` (auth) - Actualizar configuración
- `POST /config/reload` (auth) - Recargar configuración

### Real-time

- `GET /stream` - SSE stream (eventos: `signal`, `solver`, `exec_result`)
- `GET /stream/stats` - Estadísticas de clientes SSE

## Autenticación

Para endpoints que requieren autenticación, incluye el header:

```
Authorization: Bearer <JWT_TOKEN>
```

## Integración con Frontend

### Configuración en `alpha-flux-terminal`

```env
VITE_API_URL=http://localhost:7080
```

### Ejemplo de uso con SSE

```typescript
const eventSource = new EventSource(\'http://localhost:7080/stream\');

eventSource.addEventListener(\'signal\', (event) => {
  const data = JSON.parse(event.data);
  console.log(\'Nueva señal:\', data);
});

eventSource.addEventListener(\'solver\', (event) => {
  const data = JSON.parse(event.data);
  console.log(\'Resultado del solver:\', data);
});

eventSource.addEventListener(\'exec_result\', (event) => {
  const data = JSON.parse(event.data);
  console.log(\'Resultado de ejecución:\', data);
});
```

## Optimizaciones de Rendimiento

### Caché en Memoria
- TTL: 5 segundos (configurable)
- Invalidación automática
- LRU eviction

### Batch Writes
- Intervalo: 300ms (configurable)
- Tamaño máximo de lote: 500 registros
- Transacciones atómicas

### SSE Backpressure
- Cola máxima: 100 eventos por cliente
- Drop automático de eventos viejos
- Heartbeat cada 30 segundos

### Event Loop Monitoring
- Threshold de alerta: 5ms
- Logging automático de lags
- Métricas expuestas en `/health`

## Despliegue

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
CMD ["node", "dist/index.js"]
```

### Docker Compose

```yaml
services:
  api-server:
    build: ./services/api-server
    ports:
      - "7080:7080"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - TS_MOTOR_WS_URL=ws://ts-motor:7071
      - API_JWT_SECRET=${API_JWT_SECRET}
    depends_on:
      - ts-motor
```

## Monitoreo

### Métricas Clave
- Event loop lag (objetivo: <5ms)
- Memoria heap (objetivo: <512MB)
- Pool de DB (idle/waiting)
- Clientes SSE activos
- Throughput de requests

### Logs
Los logs se emiten en formato JSON estructurado en producción, y en formato pretty en desarrollo.

## Troubleshooting

### Error: "Cannot communicate with ts-motor"
- Verifica que `ts-motor` esté corriendo en el puerto configurado
- Revisa la variable `TS_MOTOR_WS_URL` en `.env`

### Error: "Database not ready"
- Verifica la conexión a PostgreSQL
- Revisa la variable `DATABASE_URL` en `.env`
- Asegúrate de que las tablas estén migradas

### Event loop lag alto
- Reduce el tamaño de los batches de DB
- Aumenta el intervalo de escritura
- Considera escalar horizontalmente

## Licencia

MIT

