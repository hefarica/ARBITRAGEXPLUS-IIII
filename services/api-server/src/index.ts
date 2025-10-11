import { buildServer } from "./server.js";
import { env } from "./env.js";
import { startMotorWs } from "./ws-client.js";
import { startSheetsPushLoop } from "./sheets/writer.js";
import { bus } from "./event-bus.js";
import { enqueueExecution } from "./db/queries.js";
import * as Sentry from "@sentry/node";

async function main() {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   ARBITRAGEXPLUS API Server (BFF)                        ║
║   High-Performance Backend for Frontend                  ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);

  console.log("[api-server] Starting services...");

  // 0. Inicializar Sentry
  if (env.SENTRY_DSN) {
    Sentry.init({
      dsn: env.SENTRY_DSN,
      environment: env.ENVIRONMENT,
      tracesSampleRate: 1.0, // Capture 100% of transactions for performance monitoring
      integrations: [
        // Add integrations as needed, e.g., for Fastify
        new Sentry.Integrations.Http({ tracing: true }),
        new Sentry.Integrations.Undici(),
      ],
    });
    console.log("[api-server] Sentry initialized.");
  } else {
    console.warn("[api-server] Sentry DSN not provided. Sentry will not be initialized.");
  }

  // 1. Conectar al ts-motor vía WebSocket
  console.log("[api-server] Connecting to ts-motor...");
  startMotorWs();

  // 2. Configurar listeners para eventos del motor
  bus.on("exec_result", (msg: any) => {
    // Guardar resultados de ejecución en la base de datos
    enqueueExecution({
      routeId: msg.routeId,
      txHash: msg.txHash,
      status: msg.status,
      reason: msg.reason,
      gasUsed: msg.gasUsed,
      profitActual: msg.profitActual
    });
  });

  // 3. Iniciar el writer a Google Sheets (opcional)
  if (env.GOOGLE_SERVICE_ACCOUNT_EMAIL && env.GSHEET_ID) {
    console.log("[api-server] Starting Sheets writer...");
    startSheetsPushLoop();
  } else {
    console.log("[api-server] Sheets writer disabled (missing configuration)");
  }

  // 4. Construir y arrancar el servidor HTTP
  console.log("[api-server] Building HTTP server...");
  const app = await buildServer();

  try {
    await app.listen({
      port: env.API_PORT,
      host: "0.0.0.0"
    });

    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   ✅ API Server running on http://0.0.0.0:${env.API_PORT}          ║
║                                                           ║
║   Endpoints:                                              ║
║   - GET  /health                                          ║
║   - GET  /routes                                          ║
║   - GET  /routes/top                                      ║
║   - GET  /routes/:routeId/evals                           ║
║   - GET  /executions                                      ║
║   - GET  /stream (SSE)                                    ║
║   - POST /exec (auth required)                            ║
║   - POST /config/reload (auth required)                   ║
║                                                           ║
║   Performance Features:                                   ║
║   - ✅ Event loop lag monitoring                          ║
║   - ✅ Database connection pooling                        ║
║   - ✅ In-memory caching (TTL: ${env.CACHE_TTL_MS}ms)                ║
║   - ✅ Batch DB writes (interval: ${env.DB_BATCH_INTERVAL_MS}ms)         ║
║   - ✅ SSE with backpressure                              ║
║   - ✅ Fast JSON serialization                            ║
║   - ✅ Rate limiting (100 req/min)                        ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    `);

    // Métricas periódicas
    setInterval(() => {
      const memUsage = process.memoryUsage();
      console.log(`[api-server] Metrics - Heap: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB / ${Math.round(memUsage.heapTotal / 1024 / 1024)}MB, RSS: ${Math.round(memUsage.rss / 1024 / 1024)}MB`);
    }, 60000); // Cada minuto

  } catch (err) {
    console.error("[api-server] Error starting server:", err);
    Sentry.captureException(err); // Capturar errores de inicio con Sentry
    process.exit(1);
  }

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`\n[api-server] Received ${signal}, shutting down gracefully...`);
    
    try {
      await app.close();
      console.log("[api-server] HTTP server closed");
      
      // Cerrar pool de base de datos
      const { pool } = await import("./db/drizzle.js");
      await pool.end();
      console.log("[api-server] Database pool closed");
      
      process.exit(0);
    } catch (err) {
      console.error("[api-server] Error during shutdown:", err);
      Sentry.captureException(err); // Capturar errores de apagado con Sentry
      process.exit(1);
    }
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch((e) => {
  console.error("[api-server] Fatal error:", e);
  Sentry.captureException(e); // Capturar errores fatales con Sentry
  process.exit(1);
});

