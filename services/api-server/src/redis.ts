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

export async function setCache(key: string, value: any, ttlSeconds: number = 3600) {
  const client = await getRedis();
  if (client) {
    await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
  }
}

export async function getCache<T>(key: string): Promise<T | null> {
  const client = await getRedis();
  if (client) {
    const cached = await client.get(key);
    return cached ? JSON.parse(cached) : null;
  }
  return null;
}

export async function publishMessage(channel: string, message: any) {
  const client = await getRedis();
  if (client) {
    await client.publish(channel, JSON.stringify(message));
  }
}

export async function subscribeToChannel(channel: string, callback: (message: any) => void) {
  const client = await getRedis();
  if (client) {
    const subscriber = client.duplicate();
    await subscriber.connect();
    await subscriber.subscribe(channel, (message) => {
      callback(JSON.parse(message));
    });
    return subscriber; // Retornar el suscriptor para poder gestionarlo (ej. unsubscribir)
  }
  return null;
}


