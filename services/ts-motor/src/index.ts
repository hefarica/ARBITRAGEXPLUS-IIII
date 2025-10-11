import "dotenv/config";
import { db } from "./db.js";
import { routeEvals } from "./schema.js";
import { eq } from "drizzle-orm";
import { createBus } from "./bus.js";
import { WebSocketServer } from "ws";
import * as Sentry from "@sentry/node";
import http from "http"; // Importar módulo http para el servidor de métricas
import { register, wsIncomingConnections, wsOutgoingConnections, wsMessagesReceived, routeEvalsCommitted, execCommandsSent, evalProcessingDuration } from "./metrics.js";

const port = Number(process.env.MOTOR_WS_PORT ?? 7071);
const metricsPort = port + 2; // Puerto para métricas, diferente al WS de entrada y salida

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
  console.log("[ts-motor] Sentry initialized.");
} else {
  console.warn("[ts-motor] Sentry DSN not provided. Sentry will not be initialized.");
}

// Mapa para almacenar datos pendientes de rutas hasta que estén completos
const pending = new Map<string, Partial<{
  gainPct: number; riskSigma: number; sharpe: number; dGdL: number; binvar: number; priority: number; startTime: bigint;
}>>();

// Servidor WebSocket para comunicar con otros servicios (ej. executor-ts)
const wss = new WebSocketServer({ port: port + 1 });

wss.on("connection", (ws) => {
  console.log("Executor-ts connected to ts-motor output WS.");
  wsOutgoingConnections.inc(); // Incrementar métrica de conexiones salientes
});

wss.on("error", (error) => {
  console.error("[ts-motor] WebSocketServer error:", error);
  Sentry.captureException(error);
});

function broadcastToExecutors(message: any) {
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(JSON.stringify(message));
        execCommandsSent.inc(); // Incrementar métrica de comandos enviados
      } catch (e) {
        console.error("[ts-motor] Error sending message to executor-ts:", e);
        Sentry.captureException(e);
      }
    }
  });
}

async function commitIfComplete(routeId: string) {
  const row = pending.get(routeId);
  if (!row) return;

  const hasCore = row.gainPct !== undefined && row.riskSigma !== undefined && row.sharpe !== undefined && row.dGdL !== undefined;
  const hasSolver = row.binvar !== undefined && row.priority !== undefined;

  if (hasCore && hasSolver) {
    try {
      await db.insert(routeEvals).values({
        routeId,
        gainPct: String(row.gainPct),
        riskSigma: String(row.riskSigma),
        sharpe: String(row.sharpe),
        dGdL: String(row.dGdL),
        binvar: Number(row.binvar),
        priority: Number(row.priority)
      }).execute();
      console.log(`Route evaluation for ${routeId} committed to DB.`);
      routeEvalsCommitted.inc(); // Incrementar métrica de evaluaciones commiteadas

      if (row.startTime) {
        const duration = Number(process.hrtime.bigint() - row.startTime) / 1_000_000_000; // segundos
        evalProcessingDuration.observe(duration);
      }

      // Lógica para decidir si ejecutar la ruta
      if (row.binvar === 1 && row.gainPct! > 0.5) {
        console.log(`Sending execution command for route ${routeId} to executor-ts.`);
        broadcastToExecutors({
          type: "execute",
          data: {
            routeId: routeId,
            gainPct: row.gainPct,
            updates: [],
            fee: 0,
            adapter: 0,
            callData: "0x"
          }
        });
      }

      pending.delete(routeId);
    } catch (error) {
      console.error(`Error committing route evaluation for ${routeId} or sending execution command:`, error);
      Sentry.captureException(error);
    }
  }
}

// Bus de entrada para recibir señales de pyth-signal-watcher y resultados de optimizer-ts
createBus(port, (msg) => {
  wsIncomingConnections.inc(); // Incrementar métrica de conexiones entrantes
  wsMessagesReceived.inc({ type: msg.type }); // Incrementar métrica de mensajes recibidos

  try {
    if (msg.type === "signal") {
      const r = pending.get(msg.routeId) ?? {};
      Object.assign(r, {
        gainPct: msg.gainPct,
        riskSigma: msg.riskSigma,
        sharpe: msg.sharpe,
        dGdL: msg.dGdL,
        startTime: process.hrtime.bigint() // Registrar tiempo de inicio de procesamiento
      });
      pending.set(msg.routeId, r);
      commitIfComplete(msg.routeId);
    } else if (msg.type === "solver") {
      for (const s of msg.results) {
        const r = pending.get(s.routeId) ?? {};
        Object.assign(r, { binvar: s.binvar, priority: s.priority });
        pending.set(s.routeId, r);
        commitIfComplete(s.routeId);
      }
    }
  } catch (e) {
    console.error("[ts-motor] Error processing incoming message:", e);
    Sentry.captureException(e);
  }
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
  console.log(`[ts-motor] Prometheus metrics exposed on http://localhost:${metricsPort}/metrics`);
});

console.log(`ts-motor listo. WS entrada puerto ${port}. WS salida puerto ${port + 1}. DATABASE_URL conectado.`);

