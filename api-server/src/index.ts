
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { z } from 'zod';
import Redis from 'ioredis';
import pkg from '../package.json' assert { type: 'json' };

const PORT = Number(process.env.PORT || 5000);
const API_KEY = process.env.API_KEY || 'changeme-axp';
const CORS_ORIGINS = (process.env.CORS_ORIGINS || '').split(',').filter(Boolean);
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';

const fastify = Fastify({ logger: { level: LOG_LEVEL } });

await fastify.register(cors, {
  origin: CORS_ORIGINS.length ? CORS_ORIGINS : true
});

await fastify.register(helmet, { contentSecurityPolicy: false });

// Redis
const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

// Simple DB check (lazy pg import)
async function dbCheck() {
  try {
    const { Client } = await import('pg');
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    await client.query('SELECT 1');
    await client.end();
    return true;
  } catch (e) {
    fastify.log.warn(e);
    return false;
  }
}

// API key preHandler
fastify.addHook('preHandler', async (req, res) => {
  if (req.url.startsWith('/health') || req.url.startsWith('/v1/version')) return;
  const key = req.headers['x-api-key'];
  if (key !== API_KEY) {
    res.code(401);
    throw new Error('Invalid API key');
  }
});

// /health
fastify.get('/health', async () => {
  const r = await redis.ping();
  const db = await dbCheck();
  return { ok: true, redis: r === 'PONG', db };
});

// version
fastify.get('/v1/version', async () => {
  return { name: pkg.name, version: pkg.version };
});

// config (mock store in redis)
fastify.get('/config', async () => {
  const v = await redis.get('axp:config');
  return { ok: true, config: v ? JSON.parse(v) : {} };
});

fastify.post('/config', async (req, res) => {
  const Schema = z.object({ updatedAt: z.any().optional(), note: z.string().optional() });
  const body = Schema.parse(req.body ?? {});
  await redis.set('axp:config', JSON.stringify(body), 'EX', 60 * 60);
  return { ok: true, saved: true };
});

// pools/dexes/chains (mock)
fastify.get('/pools', async () => ({ items: ['ETH/USDC', 'BTC/USDT', 'SOL/USDC'] }));
fastify.get('/dexes', async () => ({ items: ['uniswap', 'pancakeswap', 'raydium'] }));
fastify.get('/chains', async () => ({ items: ['ethereum', 'bsc', 'solana'] }));

// exec queue/clear (stubs)
fastify.post('/exec/queue', async () => ({ ok: true }));
fastify.post('/exec/clear', async () => ({ ok: true }));

// alerts (stub)
fastify.get('/alerts', async () => ({ items: [] }));

// rpc/latency (stub)
fastify.get('/rpc/latency', async () => ({ items: [{ chain: 'ethereum', ms: 120 }] }));

// oracles/prices (stub)
fastify.get('/oracles/prices', async () => ({ items: [{ asset: 'ETH', price: 3000 }] }));

// export/json
fastify.get('/export/json', async () => ({ status: 'ok', ts: Date.now() }));

// admin/metrics (stub JSON; integrar Prometheus en real)
fastify.get('/admin/metrics', async () => ({ counters: { requests: 1 } }));

// admin/logs (stub)
fastify.get('/admin/logs', async () => ({ logs: [] }));

fastify.listen({ port: PORT, host: '0.0.0.0' }).then(() => {
  fastify.log.info(`API listening on :${PORT}`);
});
