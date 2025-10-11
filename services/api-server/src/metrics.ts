import client from 'prom-client';
import { getEventLoopLag } from './event-bus.js';
import { pool } from './db/drizzle.js';
import { clients as sseClients } from './sse.js';

// Crear un registro por defecto
const register = client.register;

// 1. Métricas de Node.js por defecto
client.collectDefaultMetrics({ register });

// 2. Métricas personalizadas

// Contador de solicitudes HTTP
export const httpRequestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

// Histograma de duración de solicitudes HTTP
export const httpRequestDurationSeconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

// Gauge para clientes SSE activos
export const sseActiveClients = new client.Gauge({
  name: 'sse_active_clients',
  help: 'Number of active Server-Sent Events clients',
});

// Gauge para el lag del event loop
export const eventLoopLagGauge = new client.Gauge({
  name: 'nodejs_event_loop_lag_seconds',
  help: 'Event loop lag in seconds',
});

// Gauge para el estado del pool de la base de datos
export const dbPoolTotalConnections = new client.Gauge({
  name: 'db_pool_total_connections',
  help: 'Total number of connections in the DB pool',
});

export const dbPoolIdleConnections = new client.Gauge({
  name: 'db_pool_idle_connections',
  help: 'Number of idle connections in the DB pool',
});

export const dbPoolWaitingConnections = new client.Gauge({
  name: 'db_pool_waiting_connections',
  help: 'Number of waiting connections in the DB pool',
});

// Actualizar métricas personalizadas periódicamente
setInterval(() => {
  const lag = getEventLoopLag();
  eventLoopLagGauge.set(lag.current / 1000); // Convertir a segundos

  sseActiveClients.set(sseClients.size);

  dbPoolTotalConnections.set(pool.totalCount);
  dbPoolIdleConnections.set(pool.idleCount);
  dbPoolWaitingConnections.set(pool.waitingCount);
}, 5000); // Cada 5 segundos

export { register };

