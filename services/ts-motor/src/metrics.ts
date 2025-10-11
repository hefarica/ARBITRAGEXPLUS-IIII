import client from 'prom-client';

const register = client.register;

// Métricas de Node.js por defecto
client.collectDefaultMetrics({ register });

// Métricas personalizadas para ts-motor

// Contador de conexiones WebSocket entrantes (de pyth-signal-watcher y optimizer-ts)
export const wsIncomingConnections = new client.Counter({
  name: 'ts_motor_ws_incoming_connections_total',
  help: 'Total number of incoming WebSocket connections to ts-motor',
});

// Contador de conexiones WebSocket salientes (a executor-ts)
export const wsOutgoingConnections = new client.Counter({
  name: 'ts_motor_ws_outgoing_connections_total',
  help: 'Total number of outgoing WebSocket connections from ts-motor',
});

// Contador de mensajes recibidos por tipo
export const wsMessagesReceived = new client.Counter({
  name: 'ts_motor_ws_messages_received_total',
  help: 'Total number of WebSocket messages received by ts-motor',
  labelNames: ['type'],
});

// Contador de evaluaciones de ruta commiteadas a la DB
export const routeEvalsCommitted = new client.Counter({
  name: 'ts_motor_route_evals_committed_total',
  help: 'Total number of route evaluations committed to the database',
});

// Contador de comandos de ejecución enviados a executor-ts
export const execCommandsSent = new client.Counter({
  name: 'ts_motor_exec_commands_sent_total',
  help: 'Total number of execution commands sent to executor-ts',
});

// Histograma de tiempo de procesamiento de evaluaciones (desde señal hasta commit)
export const evalProcessingDuration = new client.Histogram({
  name: 'ts_motor_eval_processing_duration_seconds',
  help: 'Duration of route evaluation processing in seconds',
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

export { register };

