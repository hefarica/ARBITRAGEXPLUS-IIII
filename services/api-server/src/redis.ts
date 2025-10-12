import { initRedisClient, RedisArbitrageClient } from "../../../shared/redis-client.js";
import { env } from "./env.js";

let redisClient: RedisArbitrageClient | null = null;

export async function getRedis(): Promise<RedisArbitrageClient> {
  if (!redisClient) {
    redisClient = await initRedisClient({
      url: env.REDIS_URL,
      password: env.REDIS_PASSWORD || undefined,
      database: env.REDIS_DATABASE
    });
    console.log("[api-server] Redis client initialized");
  }
  return redisClient;
}

export async function closeRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.disconnect();
    redisClient = null;
    console.log("[api-server] Redis client closed");
  }
}

