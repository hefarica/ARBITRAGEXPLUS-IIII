import rateLimit from "@fastify/rate-limit";
import type { FastifyInstance } from "fastify";

export async function registerRateLimit(app: FastifyInstance) {
  await app.register(rateLimit, {
    max: 100, // 100 requests
    timeWindow: "1 minute",
    cache: 10000, // Cache size
    allowList: ["127.0.0.1", "::1"], // Localhost bypass
    redis: undefined, // Usar Redis en producción para rate limiting distribuido
    skipOnError: true, // No bloquear si hay error en el rate limiter
    keyGenerator: (req) => {
      // Usar IP o token de autenticación como key
      return req.headers["x-forwarded-for"] as string || req.ip;
    },
    errorResponseBuilder: (req, context) => {
      return {
        error: "Too many requests",
        message: `Rate limit exceeded. Try again in ${Math.ceil(context.ttl / 1000)} seconds.`,
        statusCode: 429,
        retryAfter: Math.ceil(context.ttl / 1000)
      };
    }
  });
}

