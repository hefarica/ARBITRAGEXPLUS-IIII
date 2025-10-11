import client from 'prom-client';

const register = client.register;

// Métricas de Node.js por defecto
client.collectDefaultMetrics({ register });

// Métricas personalizadas para executor-ts

// Contador de comandos de ejecución recibidos
export const execCommandsReceived = new client.Counter({
  name: 'executor_exec_commands_received_total',
  help: 'Total number of execution commands received from ts-motor',
});

// Contador de transacciones enviadas
export const transactionsSent = new client.Counter({
  name: 'executor_transactions_sent_total',
  help: 'Total number of transactions sent',
});

// Contador de errores de ejecución de transacciones
export const transactionExecutionErrors = new client.Counter({
  name: 'executor_transaction_execution_errors_total',
  help: 'Total number of errors during transaction execution',
});

// Histograma de duración de la ejecución de transacciones
export const transactionExecutionDuration = new client.Histogram({
  name: 'executor_transaction_execution_duration_seconds',
  help: 'Duration of transaction execution in seconds',
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

export { register };

