import Fastify from "fastify";
import cors from "@fastify/cors";
import { registerRateLimit } from "./security/rateLimit.js";
import { healthRoutes } from "./routes/health.js";
import { routeCatalog } from "./routes/routes.js";
import { evalRoutes } from "./routes/evals.js";
import { configRoutes } from "./routes/config.js";
import { execRoutes } from "./routes/exec.js";
import { sseRoutes } from "./sse.js";
import { sheetsRoutes } from "./routes/sheets.js";
import { env } from "./env.js";
import { httpRequestCounter, httpRequestDurationSeconds, register } from "./metrics.js";

export async function buildServer() {
  const app = Fastify({
    logger: {
      level: process.env.NODE_ENV === "production" ? "info" : "debug",
      transport: process.env.NODE_ENV !== "production" ? {
        target: "pino-pretty",
        options: {
          translateTime: "HH:MM:ss Z",
          ignore: "pid,hostname"
        }
      } : undefined
    },
    trustProxy: true,
    requestIdHeader: "x-request-id",
    requestIdLogLabel: "reqId",
    disableRequestLogging: false,
    bodyLimit: 1048576, // 1MB
    keepAliveTimeout: 72000, // 72 segundos
  });

  // CORS configuration
  await app.register(cors, {
    origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN,
    credentials: false,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"]
  });

  // Rate limiting
  await registerRateLimit(app);

  // Prometheus metrics
  app.addHook("onRequest", (request, reply, done) => {
    (request as any).metrics = { start: process.hrtime.bigint() };
    done();
  });

  app.addHook("onResponse", (request, reply, done) => {
    const duration = Number(process.hrtime.bigint() - (request as any).metrics.start) / 1_000_000_000; // segundos
    const route = request.routerPath || request.url;
    const method = request.method;
    const statusCode = reply.statusCode;

    httpRequestCounter.inc({ method, route, status_code: statusCode });
    httpRequestDurationSeconds.observe({ method, route, status_code: statusCode }, duration);
    done();
  });

  app.get("/metrics", async (request, reply) => {
    reply.header("Content-Type", register.contentType);
    return register.metrics();
  });

  // Error handler
  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);
    
    if (error.validation) {
      reply.status(400).send({
        error: "Validation Error",
        message: error.message,
        details: error.validation
      });
      return;
    }

    reply.status(error.statusCode || 500).send({
      error: error.name || "Internal Server Error",
      message: error.message || "An unexpected error occurred",
      statusCode: error.statusCode || 500
    });
  });

  // Not found handler
  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      error: "Not Found",
      message: `Route ${request.method} ${request.url} not found`,
      statusCode: 404
    });
  });

  // Register routes
  await app.register(healthRoutes);
  await app.register(routeCatalog);
  await app.register(evalRoutes);
  await app.register(configRoutes);
  await app.register(execRoutes);
  await app.register(sseRoutes);
  await app.register(sheetsRoutes);
  await app.register(rpcRoutes);
  await app.register(alertsRoutes);
  await app.register(pythRoutes);
  await app.register(versionRoutes);

  // Root endpoint
  app.get("/", async () => ({
    service: "ARBITRAGEXPLUS API Server",
    version: "1.0.0",
    status: "running",
    endpoints: {
      health: "/health",
      status: "/status",
      routes: "/routes",
      liveRoutes: "/routes/live",
      evaluations: "/routes/:routeId/evals",
      executions: "/executions",
      rpcLatency: "/rpc/latency",
      alerts: "/alerts",
      pythFeeds: "/feeds/pyth/:symbol",
      config: "/config",
      stream: "/stream (SSE)",
      metrics: "/metrics (Prometheus)",
      version: "/version"
    }
  }));

  return app;
}



import { statusRoutes } from "./routes/status.js";


  await app.register(statusRoutes);


import { rpcRoutes } from "./routes/rpc.js";


import { alertsRoutes } from "./routes/alerts.js";


import { pythRoutes } from "./routes/pyth.js";


import { versionRoutes } from "./routes/version.js";
