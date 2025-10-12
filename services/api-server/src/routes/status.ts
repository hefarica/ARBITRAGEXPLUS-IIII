import type { FastifyInstance } from "fastify";
import { getRedis } from "../redis.js";

export async function statusRoutes(app: FastifyInstance) {
  app.get("/status", async () => {
    const redis = await getRedis();
    const bffHeartbeat = await redis.get("arbitrage:status:bff");
    const pythonHeartbeat = await redis.get("arbitrage:status:python");
    const engineHeartbeat = await redis.get("arbitrage:status:engine");
    const executorHeartbeat = await redis.get("arbitrage:status:executor");

    return {
      bff: bffHeartbeat ? JSON.parse(bffHeartbeat) : { status: "unknown" },
      pythonCollector: pythonHeartbeat ? JSON.parse(pythonHeartbeat) : { status: "unknown" },
      rustEngine: engineHeartbeat ? JSON.parse(engineHeartbeat) : { status: "unknown" },
      tsExecutor: executorHeartbeat ? JSON.parse(executorHeartbeat) : { status: "unknown" },
      timestamp: new Date().toISOString(),
    };
  });
}

