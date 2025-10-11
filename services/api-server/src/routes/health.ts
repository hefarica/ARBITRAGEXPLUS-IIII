import type { FastifyInstance } from "fastify";
import { getEventLoopLag } from "../event-bus.js";
import { pool } from "../db/drizzle.js";

export async function healthRoutes(app: FastifyInstance) {
  app.get("/health", async () => {
    const eventLoopLag = getEventLoopLag();
    
    // Check database connection
    let dbHealthy = false;
    try {
      await pool.query("SELECT 1");
      dbHealthy = true;
    } catch (e) {
      console.error("[api-server] Database health check failed:", e);
    }

    return {
      ok: true,
      service: "api-server",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      eventLoopLag: {
        current: eventLoopLag.current,
        max: eventLoopLag.max,
        healthy: eventLoopLag.max < 50 // < 50ms es saludable
      },
      database: {
        connected: dbHealthy,
        poolSize: pool.totalCount,
        idle: pool.idleCount,
        waiting: pool.waitingCount
      },
      memory: {
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
        heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024)
      }
    };
  });

  app.get("/health/ready", async (req, rep) => {
    try {
      await pool.query("SELECT 1");
      return { ready: true };
    } catch (e) {
      rep.status(503).send({ ready: false, error: "Database not ready" });
    }
  });

  app.get("/health/live", async () => {
    return { alive: true };
  });
}

