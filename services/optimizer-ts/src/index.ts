import 'dotenv/config';
import { selectRoutes, rankRoutes } from './ilp.js';
import { getUniswapV2Pools, getUniswapV3Pools } from './dex_connectors';
import WebSocket from 'ws';
import * as Sentry from "@sentry/node";
import http from "http"; // Importar módulo http para el servidor de métricas
import { register, optimizerRunsTotal, solverDurationSeconds, routesSelectedGauge, optimizerErrorsTotal } from "./metrics.js";

// Inicializar Sentry
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.ENVIRONMENT || "development",
    tracesSampleRate: 1.0,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.Undici(),
    ],
  });
  console.log("[optimizer-ts] Sentry initialized.");
} else {
  console.warn("[optimizer-ts] Sentry DSN not provided. Sentry will not be initialized.");
}

const metricsPort = Number(process.env.METRICS_PORT || 9091); // Puerto para métricas

async function loop() {
  const tsMotorWsUrl = process.env.TS_MOTOR_WS_URL || 'ws://localhost:7071';
  const tsMotorWs = new WebSocket(tsMotorWsUrl);

  tsMotorWs.onopen = () => {
    console.log(`Connected to ts-motor at ${tsMotorWsUrl}`);
  };

  tsMotorWs.onerror = (error) => {
    console.error(`ts-motor WebSocket error:`, error);
    Sentry.captureException(error);
  };

  tsMotorWs.onclose = () => {
    console.log(`Disconnected from ts-motor at ${tsMotorWsUrl}`);
    // Implementar lógica de reconexión si es necesario
  };

  const iv = Number(process.env.OPTIMIZER_INTERVAL_MS || 10000);

  while (true) {
    optimizerRunsTotal.inc(); // Incrementar contador de ejecuciones del optimizador
    try {
      // Simulación de datos de entrada para el solver
      // Integración de conectores DEX
      const uniswapV2Pools = await getUniswapV2Pools();
      console.log("Uniswap V2 Pools:", uniswapV2Pools);

      const uniswapV3Pools = await getUniswapV3Pools();
      console.log("Uniswap V3 Pools:", uniswapV3Pools);

      const c = Array.from({ length: 30 }).map((_, i) => {
        const g = Math.random() * 1.8;
        const r = Math.random() * 0.2;
        const s = g / Math.max(r, 1e-3);
        const d = Math.random() * 0.01;
        return { id: `R${i + 1}`, gain: g, risk: r, lat: 80 + Math.random() * 60, sharpe: s, dgdl: d };
      });

      const solverStartTime = process.hrtime.bigint();
      const pickIdx = selectRoutes(c, 0.5, 5);
      const solverDuration = Number(process.hrtime.bigint() - solverStartTime) / 1_000_000_000; // segundos
      solverDurationSeconds.observe(solverDuration);
      routesSelectedGauge.set(pickIdx.length); // Establecer número de rutas seleccionadas

      // Obtener las rutas seleccionadas por el solver ILP
      const selectedRoutes = pickIdx.map(idx => c[idx]);

      // Clasificar solo las rutas seleccionadas
      const rankedSelectedRoutes = rankRoutes(selectedRoutes);

      const solverResults = rankedSelectedRoutes.map((route, priority) => ({
        routeId: route.id,
        binvar: 1, // 1 si la ruta es seleccionada por el solver
        priority: priority + 1, // Prioridad basada en el orden de la clasificación
      }));

      // Enviar resultados al ts-motor
      if (tsMotorWs.readyState === WebSocket.OPEN) {
        tsMotorWs.send(JSON.stringify({ type: "solver", results: solverResults }));
        console.log(`Solver results sent to ts-motor: ${JSON.stringify(solverResults)}`);
      } else {
        console.warn("ts-motor WebSocket is not open. Solver results not sent.");
      }
    } catch (e) {
      console.error("[optimizer-ts] Error in optimization loop:", e);
      Sentry.captureException(e);
      optimizerErrorsTotal.inc(); // Incrementar contador de errores
    }

    await new Promise((r) => setTimeout(r, iv));
  }
}

loop().catch((e) => {
  console.error("[optimizer-ts] Fatal error during startup:", e);
  Sentry.captureException(e);
  optimizerErrorsTotal.inc(); // Incrementar contador de errores fatales
});

// Servidor HTTP para exponer métricas de Prometheus
const metricsServer = http.createServer(async (req, res) => {
  if (req.url === "/metrics") {
    res.setHeader("Content-Type", register.contentType);
    res.end(await register.metrics());
  } else {
    res.writeHead(404).end("Not Found");
  }
});

metricsServer.listen(metricsPort, () => {
  console.log(`[optimizer-ts] Prometheus metrics exposed on http://localhost:${metricsPort}/metrics`);
});

