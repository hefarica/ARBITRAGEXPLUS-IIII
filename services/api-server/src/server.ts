import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import { registerRateLimit } from "./security/rateLimit.js";
import { healthRoutes } from "./routes/health.js";
import { routeRoutes } from "./routes/routes.js";
import { evalRoutes } from "./routes/evals.js";
import { configRoutes } from "./routes/config.js";
import { execRoutes } from "./routes/exec.js";
import { sseRoutes } from "./sse.js";
import { sheetsRoutes } from "./routes/sheets.js";
import { adminRoutes } from "./routes/admin.js";
import { chainsRoutes } from "./routes/chains.js";
import { dexesRoutes } from "./routes/dexes.js";
import { exportRoutes } from "./routes/export.js";
import { oraclesRoutes } from "./routes/oracles.js";
import { poolsRoutes } from "./routes/pools.js";
import { statusRoutes } from "./routes/status.js";
import { env } from "./env.js";
import { httpRequestCounter, httpRequestDurationSeconds, register } from "./metrics.js";
import { sendTelegramNotification } from "./utils/notifications/telegram.js";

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
  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https://www.google-analytics.com"],
        connectSrc: ["'self'", "https://www.google-analytics.com"],
        frameSrc: ["'self'"],
      },
    },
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

    const statusCode = error.statusCode || 500;
    if (statusCode >= 500) {
      const errorMessage = `Critical API Error: ${error.name || "Internal Server Error"} - ${error.message || "An unexpected error occurred"} at ${request.method} ${request.url}`;
      console.error(errorMessage);
      sendTelegramNotification(errorMessage);
    }

    reply.status(statusCode).send({
      error: error.name || "Internal Server Error",
      message: error.message || "An unexpected error occurred",
      statusCode: statusCode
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
  await app.register(routeRoutes);
  await app.register(evalRoutes);
  await app.register(configRoutes);
  await app.register(execRoutes);
  await app.register(sseRoutes);
  await app.register(sheetsRoutes);
  await app.register(adminRoutes);
  await app.register(chainsRoutes);
  await app.register(dexesRoutes);
  await app.register(exportRoutes);
  await app.register(oraclesRoutes);
  await app.register(poolsRoutes);
  await app.register(statusRoutes);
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

