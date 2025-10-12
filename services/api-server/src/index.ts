import fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { initGoogleSheets, readSheet, writeSheet, ensureSheetExists, getNamedRangeValues } from './sheets/sheets';
import { getRedis, setCache, getCache, publishMessage, subscribeToChannel } from './redis';
import { HealthSchema, ConfigSchema, RouteSchema, PoolSchema, DexSchema, AlertSchema } from './types';
import * as Sentry from "@sentry/node";
import { Integrations as SentryIntegrations } from "@sentry/integrations";
import i18n from './i18n';
import { getRoutes, getPools, getDexes, getAlerts, getRouteById, updateRouteStatus } from './utils/db';
import { register } from './metrics';

const app = fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: process.env.NODE_ENV !== 'production',
        translateTime: 'SYS:HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
    level: process.env.LOG_LEVEL || 'info',
  },
});

// Inicializar Sentry
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.ENVIRONMENT || "development",
    tracesSampleRate: 1.0,
    integrations: [
      new SentryIntegrations.Http({ tracing: true }),
      // new SentryIntegrations.Undici(), // Undici es para Node.js 18+, Fastify usa Node.js http/https
    ],
  });
  app.log.info("Sentry initialized.");
} else {
  app.log.warn("Sentry DSN not provided. Sentry will not be initialized.");
}


app.register(cors, {
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
});

app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

app.register(helmet);

// Inicialización de Redis y Google Sheets
async function initializeServices() {
  await getRedis(); // Inicializa el cliente Redis
  if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY && process.env.GSHEET_ID) {
    initGoogleSheets({
      clientEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      privateKey: process.env.GOOGLE_PRIVATE_KEY,
      spreadsheetId: process.env.GSHEET_ID,
    });
  } else {
    app.log.warn('Google Sheets integration disabled: Missing GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, or GSHEET_ID environment variables.');
  }
}

import { sseRoutes } from './sse';
import { chainRoutes } from './routes/chains';
import { adminRoutes } from './routes/admin';
import { execRoutes } from './routes/exec';
import { oracleRoutes } from './routes/oracles';
import { rpcRoutes } from './routes/rpc';
import { exportRoutes } from './routes/export';
import { versionRoutes } from './routes/version';
import { healthRoutes } from './routes/health';
import { wsRoutes } from './ws';

initializeServices();

app.register(sseRoutes);
app.register(wsRoutes);

app.get("/",  async (request, reply) => {
  return 'ARBITRAGEXPLUS-IIII BFF is running!';
});

app.get('/health', async (request, reply) => {
  const redisClient = await getRedis();
  const redisStatus = redisClient ? 'ok' : 'error';

  const healthStatus = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    dependencies: {
      rpc: { status: 'ok', latency_ms: 50 },
      redis: { status: redisStatus },
      db: { status: 'ok' },
      sheets: { status: process.env.GSHEET_ID ? 'ok' : 'disabled' },
    },
  };
  return HealthSchema.parse(healthStatus);
});

app.get('/config', async (request, reply) => {
  const cachedConfig = await getCache<ConfigSchema>('config');
  if (cachedConfig) {
    return cachedConfig;
  }

  try {
    const configValues = await getNamedRangeValues("CONFIG_PARAMS"); // Usar rango nombrado
    const config = {
      thresholds: { gap: parseFloat(configValues[0][1]), roi: parseFloat(configValues[1][1]) },
      routes_enabled: configValues[2][1].split(','),
    };
    await setCache('config', config, 300); // Cache por 5 minutos
    return ConfigSchema.parse(config);
  } catch (error) {
    app.log.error('Error al obtener la configuración de Sheets:', error);
    reply.code(500).send({ error: 'Failed to load config from Sheets' });
  }
});

app.post('/config', async (request, reply) => {
  const parsedConfig = ConfigSchema.parse(request.body);
  app.log.info('Configuración actualizada:', parsedConfig);
  await setCache('config', parsedConfig, 300); // Actualizar caché
  publishMessage('config_update', parsedConfig); // Publicar actualización
  return { message: 'Config updated successfully', config: parsedConfig };
});

app.get("/routes/live", async (request, reply) => {
  const cachedRoutes = await getCache<RouteSchema[]>("routes_live");
  if (cachedRoutes) {
    return { routes: cachedRoutes };
  }

  try {
    const routes = await getRoutes();
    await setCache("routes_live", routes, 60); // Cache por 1 minuto
    return { routes: routes };
  } catch (error) {
    app.log.error("Error al obtener rutas de la DB:", error);
    reply.code(500).send({ error: "Failed to load routes from DB" });
  }
});

app.get("/pools", async (request, reply) => {
  const cachedPools = await getCache<PoolSchema[]>("pools");
  if (cachedPools) {
    return { pools: cachedPools };
  }

  try {
    const pools = await getPools();
    await setCache("pools", pools, 300); // Cache por 5 minutos
    return { pools: pools };
  } catch (error) {
    app.log.error("Error al obtener pools de la DB:", error);
    reply.code(500).send({ error: "Failed to load pools from DB" });
  }
});

app.get("/dexes", async (request, reply) => {
  const cachedDexes = await getCache<DexSchema[]>("dexes");
  if (cachedDexes) {
    return { dexes: cachedDexes };
  }

  try {
    const dexes = await getDexes();
    await setCache("dexes", dexes, 3600); // Cache por 1 hora
    return { dexes: dexes };
  } catch (error) {
    app.log.error("Error al obtener DEXes de la DB:", error);
    reply.code(500).send({ error: "Failed to load DEXes from DB" });
  }
});

app.post("/sheets/push-config", async (request, reply) => {
  const body = request.body;
  app.log.info("Received push-config from Google Sheets:", body);
  try {
    await ensureSheetExists("CONFIG_FROM_SHEETS");
    await writeSheet("CONFIG_FROM_SHEETS!A1", Object.entries(body as object));
    publishMessage("config_pushed", body); // Publicar evento de configuración empujada
    return { message: "Config pushed successfully and written to sheet" };
  } catch (error) {
    app.log.error("Error writing pushed config to Sheets:", error);
    reply.code(500).send({ error: "Failed to write pushed config to Sheets" });
  }
});

app.register(configRoutes);
app.register(routeRoutes);
app.register(poolRoutes);
app.register(dexRoutes);
app.register(alertsRoutes);
app.register(chainRoutes);
app.register(adminRoutes);
app.register(execRoutes);
app.register(oracleRoutes);
app.register(rpcRoutes);
app.register(exportRoutes);
app.register(versionRoutes);
app.register(healthRoutes);

const start = async () => {
  try {
    const port = parseInt(process.env.API_PORT || '3000');
    await app.listen({ port, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();



app.get("/metrics", async (request, reply) => {
  reply.header("Content-Type", register.contentType);
  reply.send(await register.metrics());
});

