import type { FastifyInstance } from "fastify";
import { getRedis } from "../redis.js";

export async function pythRoutes(app: FastifyInstance) {
  app.get("/feeds/pyth/:symbol", async (req: any, rep) => {
    const { symbol } = req.params;
    const redis = await getRedis();
    const pythData = await redis.get(`pyth:${symbol}`);
    if (pythData) {
      return JSON.parse(pythData);
    } else {
      rep.status(404).send({ error: "Pyth feed not found for symbol" });
    }
  });
}

