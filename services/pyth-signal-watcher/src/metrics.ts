import client from 'prom-client';

const register = client.register;

// Métricas de Node.js por defecto
client.collectDefaultMetrics({ register });

// Métricas personalizadas para pyth-signal-watcher

// Contador de señales Pyth recibidas
export const pythSignalsReceived = new client.Counter({
  name: 'pyth_signals_received_total',
  help: 'Total number of Pyth signals received',
  labelNames: ['asset_pair'],
});

// Contador de errores al procesar señales Pyth
export const pythSignalProcessingErrors = new client.Counter({
  name: 'pyth_signal_processing_errors_total',
  help: 'Total number of errors when processing Pyth signals',
  labelNames: ['error_type'],
});

// Contador de mensajes enviados a ts-motor
export const tsMotorMessagesSent = new client.Counter({
  name: 'pyth_ts_motor_messages_sent_total',
  help: 'Total number of messages sent to ts-motor',
  labelNames: ['message_type'],
});

// Histograma de latencia de la conexión Pyth (si es posible medir)
export const pythConnectionLatency = new client.Histogram({
  name: 'pyth_connection_latency_seconds',
  help: 'Latency of Pyth connection in seconds',
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

// Gauge para el número de rutas activas monitoreadas
export const activeRoutesMonitored = new client.Gauge({
  name: 'pyth_active_routes_monitored',
  help: 'Number of active routes currently being monitored',
});

export { register };

