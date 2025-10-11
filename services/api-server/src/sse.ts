import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { bus } from "./event-bus.js";

// Gestión de clientes SSE con backpressure
const clients = new Set<FastifyReply>();
const MAX_QUEUE_SIZE = 100;

export async function sseRoutes(app: FastifyInstance) {
  app.get("/stream", async (req: FastifyRequest, rep: FastifyReply) => {
    rep.raw.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "Access-Control-Allow-Origin": "*",
      "X-Accel-Buffering": "no" // Nginx bypass
    });

    // Enviar evento inicial de conexión
    rep.raw.write(`event: connected\n`);
    rep.raw.write(`data: ${JSON.stringify({ timestamp: new Date().toISOString() })}\n\n`);

    clients.add(rep);
    let queueSize = 0;

    const send = (type: string, data: unknown) => {
      // Backpressure: si la cola es muy grande, descartamos eventos viejos
      if (queueSize > MAX_QUEUE_SIZE) {
        console.warn(`[api-server] SSE client queue overflow, dropping event: ${type}`);
        return;
      }

      try {
        rep.raw.write(`event: ${type}\n`);
        rep.raw.write(`data: ${JSON.stringify(data)}\n\n`);
        queueSize++;
        
        // Reset queue size después de un pequeño delay
        setTimeout(() => queueSize--, 100);
      } catch (e) {
        console.error(`[api-server] Error sending SSE event:`, e);
        cleanup();
      }
    };

    const onSignal = (m: any) => send("signal", m);
    const onSolver = (m: any) => send("solver", m);
    const onExec = (m: any) => send("exec_result", m);

    bus.on("signal", onSignal);
    bus.on("solver", onSolver);
    bus.on("exec_result", onExec);

    const cleanup = () => {
      bus.off("signal", onSignal);
      bus.off("solver", onSolver);
      bus.off("exec_result", onExec);
      clients.delete(rep);
      console.log(`[api-server] SSE client disconnected. Active clients: ${clients.size}`);
    };

    req.raw.on("close", cleanup);
    req.raw.on("error", cleanup);

    // Heartbeat para mantener la conexión viva
    const heartbeat = setInterval(() => {
      try {
        rep.raw.write(`:heartbeat\n\n`);
      } catch (e) {
        clearInterval(heartbeat);
        cleanup();
      }
    }, 30000); // Cada 30 segundos

    req.raw.on("close", () => clearInterval(heartbeat));

    console.log(`[api-server] SSE client connected. Active clients: ${clients.size}`);
  });

  // Endpoint para obtener estadísticas de SSE
  app.get("/stream/stats", async () => {
    return {
      activeClients: clients.size,
      maxQueueSize: MAX_QUEUE_SIZE
    };
  });
}

// Función para broadcast a todos los clientes (uso futuro)
export function broadcastSSE(event: string, data: any) {
  const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  
  for (const client of clients) {
    try {
      client.raw.write(message);
    } catch (e) {
      console.error(`[api-server] Error broadcasting to client:`, e);
      clients.delete(client);
    }
  }
}

