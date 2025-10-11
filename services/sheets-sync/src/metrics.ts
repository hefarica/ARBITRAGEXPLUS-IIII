import client from 'prom-client';

const register = client.register;

// Métricas de Node.js por defecto
client.collectDefaultMetrics({ register });

// Métricas personalizadas para sheets-sync

// Contador de sincronizaciones de hojas exitosas
export const sheetsSyncSuccessTotal = new client.Counter({
  name: 'sheets_sync_success_total',
  help: 'Total number of successful sheet synchronizations',
});

// Contador de errores de sincronización de hojas
export const sheetsSyncErrorsTotal = new client.Counter({
  name: 'sheets_sync_errors_total',
  help: 'Total number of errors during sheet synchronization',
  labelNames: ['error_type'],
});

// Histograma de duración de la sincronización de hojas
export const sheetsSyncDurationSeconds = new client.Histogram({
  name: 'sheets_sync_duration_seconds',
  help: 'Duration of sheet synchronization in seconds',
  buckets: [0.1, 0.5, 1, 2.5, 5, 10, 30, 60],
});

// Gauge para el número de filas sincronizadas en la última ejecución
export const sheetsSyncRowsSynced = new client.Gauge({
  name: 'sheets_sync_rows_synced_last_run',
  help: 'Number of rows synced to Google Sheets in the last run',
});

export { register };

