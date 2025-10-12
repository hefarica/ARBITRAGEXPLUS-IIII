import type { FastifyInstance } from "fastify";
import { getRedis } from "../redis.js";

export async function rpcRoutes(app: FastifyInstance) {
  app.get("/rpc/latency", async () => {
    const redis = await getRedis();
    const latencyData = await redis.get("arbitrage:rpc-lat");
    return latencyData ? JSON.parse(latencyData) : {};
  });
}

