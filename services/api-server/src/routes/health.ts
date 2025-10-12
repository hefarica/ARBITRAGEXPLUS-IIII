import type { FastifyInstance } from "fastify";
import { getEventLoopLag } from "../event-bus.js";
import { db } from "../db"; // Importar el cliente Drizzle
import { getRedis } from "../redis"; // Importar el cliente Redis
import { initGoogleSheets } from "../sheets/sheets"; // Importar la inicialización de Google Sheets

export async function healthRoutes(app: FastifyInstance) {
  app.get("/health", async (request, reply) => {
    const healthStatus: { [key: string]: string } = {};
    let overallStatus = "ok";

    // Existing checks
    const eventLoopLag = getEventLoopLag();
    healthStatus.eventLoopLag = eventLoopLag.max < 50 ? "ok" : "warning";

    // Check Redis
    try {
      const redis = await getRedis();
      await redis.ping();
      healthStatus.redis = "ok";
    } catch (error) {
      app.log.error("Redis health check failed:", error);
      healthStatus.redis = "error";
      overallStatus = "error";
    }

    // Check Database
    try {
      await db.select().from(db.schema.routes).limit(1);
      healthStatus.database = "ok";
    } catch (error) {
      app.log.error("Database health check failed:", error);
      healthStatus.database = "error";
      overallStatus = "error";
    }

    // Check Google Sheets (assuming initGoogleSheets also performs a basic check)
    try {
      await initGoogleSheets(); // Re-initialize to ensure connection
      healthStatus.googleSheets = "ok";
    } catch (error) {
      app.log.error("Google Sheets health check failed:", error);
      healthStatus.googleSheets = "error";
      overallStatus = "error";
    }

    // Check RPC (placeholder, actual check would involve pinging RPC endpoints)
    healthStatus.rpc = "unknown"; // Actual implementation in rpcRoutes

    if (overallStatus === "error") {
      reply.code(500);
    }

    return { status: overallStatus, checks: healthStatus };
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

