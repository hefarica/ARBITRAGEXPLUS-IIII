import type { FastifyInstance } from "fastify";
import { getRedis } from "../redis.js";

export async function alertsRoutes(app: FastifyInstance) {
  app.get("/alerts", async () => {
    const redis = await getRedis();
    const alerts = await redis.lrange("arbitrage:alerts", 0, -1);
    return alerts.map(alert => JSON.parse(alert));
  });
}

