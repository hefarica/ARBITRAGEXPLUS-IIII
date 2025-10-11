import client from 'prom-client';

const register = client.register;

// Métricas de Node.js por defecto
client.collectDefaultMetrics({ register });

// Métricas personalizadas para optimizer-ts

// Contador de ejecuciones del optimizador
export const optimizerRunsTotal = new client.Counter({
  name: 'optimizer_runs_total',
  help: 'Total number of optimizer runs',
});

// Histograma de duración del solver ILP
export const solverDurationSeconds = new client.Histogram({
  name: 'optimizer_solver_duration_seconds',
  help: 'Duration of the ILP solver in seconds',
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

// Gauge para el número de rutas seleccionadas por el solver
export const routesSelectedGauge = new client.Gauge({
  name: 'optimizer_routes_selected_total',
  help: 'Number of routes selected by the ILP solver',
});

// Contador de errores en el optimizador
export const optimizerErrorsTotal = new client.Counter({
  name: 'optimizer_errors_total',
  help: 'Total number of errors in the optimizer',
});

export { register };

