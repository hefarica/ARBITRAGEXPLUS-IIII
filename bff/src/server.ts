import express from 'express';
import cors from 'cors';
import Redis from 'ioredis';
import pino from 'pino';

const log = pino({ level: process.env.LOG_LEVEL || 'info' });
const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const redis = new Redis(REDIS_URL);

// Health
app.get('/health', async (_req, res) => {
  try {
    await redis.ping();
    res.json({ ok: true, ts: Date.now() });
  } catch (e:any) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Sheets triggers
app.post('/sheets/push-config', async (req, res) => {
  try {
    const { spreadsheetId } = req.body || {};
    if (!spreadsheetId) return res.status(400).json({ error: 'spreadsheetId requerido' });
    await redis.set('axp:last_push', JSON.stringify({ spreadsheetId, ts: Date.now() }));
    res.json({ ok: true });
  } catch (e:any) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Routes/alerts feed
app.get('/routes', async (_req, res) => {
  const routes = await redis.get('axp:routes') || '[]';
  res.type('application/json').send(routes);
});
app.get('/alerts', async (_req, res) => {
  const alerts = await redis.get('axp:alerts') || '[]';
  res.type('application/json').send(alerts);
});

// SSE live
app.get('/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  const send = async () => {
    const routes = await redis.get('axp:routes') || '[]';
    const alerts = await redis.get('axp:alerts') || '[]';
    res.write(`data: ${JSON.stringify({ routes: JSON.parse(routes), alerts: JSON.parse(alerts), t: Date.now() })}\n\n`);
  };
  const id = setInterval(send, 10_000);
  req.on('close', () => clearInterval(id));
  send();
});

const port = process.env.PORT || 8080;
app.listen(port, () => log.info({ msg: 'BFF listening', port }));
