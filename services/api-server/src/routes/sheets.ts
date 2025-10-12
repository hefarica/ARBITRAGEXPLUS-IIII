import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { bus } from "../event-bus.js";
import { env } from "../env.js";

/**
 * Endpoints para la integración con Google Sheets (cerebro del sistema)
 */

// Esquemas de validación
const PushConfigSchema = z.object({
  spreadsheetId: z.string(),
  trigger: z.enum(['manual', 'auto'])
});

const RefreshPoolsSchema = z.object({
  spreadsheetId: z.string()
});

const SyncThresholdsSchema = z.object({
  spreadsheetId: z.string()
});

import { getRedis } from "../redis.js";

export const sheetsRoutes: FastifyPluginAsync = async (fastify) => {
  
  // POST /sheets/push-config
  fastify.post('/sheets/push-config', {
    schema: {
      body: PushConfigSchema,
      response: {
        200: z.object({
          success: z.boolean(),
          message: z.string(),
          version: z.string().optional()
        })
      }
    }
  }, async (request, reply) => {
    const { spreadsheetId, trigger } = request.body as z.infer<typeof PushConfigSchema>;
    
    fastify.log.info({ spreadsheetId, trigger }, 'Push config requested');
    
    // Emitir evento al bus para que otros servicios lo procesen
    bus.emit('sheets:push-config', { spreadsheetId, trigger, timestamp: Date.now() });
    
    // Aquí iría la lógica para leer la configuración de Sheets y escribirla en Redis
    // Por ahora, simulamos una respuesta exitosa
    
    return {
      success: true,
      message: 'Configuración enviada a Redis',
      version: `v${Date.now()}`
    };
  });

  // POST /sheets/refresh-pools
  fastify.post('/sheets/refresh-pools', {
    schema: {
      body: RefreshPoolsSchema,
      response: {
        200: z.object({
          success: z.boolean(),
          message: z.string()
        })
      }
    }
  }, async (request, reply) => {
    const { spreadsheetId } = request.body as z.infer<typeof RefreshPoolsSchema>;
    
    fastify.log.info({ spreadsheetId }, 'Refresh pools requested');
    
    // Emitir evento al bus para que el Python Collector repueble las hojas
    bus.emit('sheets:refresh-pools', { spreadsheetId, timestamp: Date.now() });
    
    return {
      success: true,
      message: 'Actualización de pools iniciada'
    };
  });

  // POST /sheets/sync-thresholds
  fastify.post('/sheets/sync-thresholds', {
    schema: {
      body: SyncThresholdsSchema,
      response: {
        200: z.object({
          success: z.boolean(),
          message: z.string()
        })
      }
    }
  }, async (request, reply) => {
    const { spreadsheetId } = request.body as z.infer<typeof SyncThresholdsSchema>;
    
    fastify.log.info({ spreadsheetId }, 'Sync thresholds requested');
    
    // Emitir evento al bus
    bus.emit('sheets:sync-thresholds', { spreadsheetId, timestamp: Date.now() });
    
    return {
      success: true,
      message: 'Sincronización de thresholds iniciada'
    };
  });

  // GET /status - Estado de servicios
  fastify.get('/status', {
    schema: {
      response: {
        200: z.object({
          services: z.array(z.object({
            name: z.string(),
            state: z.string(),
            lastHeartbeat: z.string(),
            latencyMs: z.number()
          }))
        })
      }
    }
  }, async (request, reply) => {
    const redis = await getRedis();
    
    // Actualizar heartbeat del BFF
    await redis.setHeartbeat('BFF');
    
    // Obtener estado de todos los servicios
    const services = await redis.getAllServicesStatus();
    
    return { services };
  });

  // GET /routes/live - Rutas armadas
  fastify.get('/routes/live', {
    schema: {
      response: {
        200: z.object({
          routes: z.array(z.object({
            route_id: z.string(),
            path: z.string(),
            hops: z.number(),
            chains: z.array(z.string()),
            dexes: z.array(z.string()),
            gap_pct: z.number(),
            roi_neto_pct: z.number(),
            sharpe: z.number(),
            dgdl: z.number(),
            fill_prob_pct: z.number(),
            priority: z.number(),
            estado: z.string()
          }))
        })
      }
    }
  }, async (request, reply) => {
    const redis = await getRedis();
    const routes = await redis.getRoutes();
    return { routes };
  });

  // GET /rpc/latency - Latencias RPC
  fastify.get('/rpc/latency', {
    schema: {
      response: {
        200: z.object({
          items: z.array(z.object({
            chainId: z.number(),
            name: z.string(),
            provider: z.string(),
            region: z.string(),
            latencyMs: z.number(),
            status: z.string()
          }))
        })
      }
    }
  }, async (request, reply) => {
    return rpcLatencyData;
  });

  // GET /alerts - Alertas
  fastify.get('/alerts', {
    schema: {
      response: {
        200: z.object({
          alerts: z.array(z.object({
            ts: z.string(),
            severity: z.string(),
            source: z.string(),
            message: z.string(),
            action: z.string().optional()
          }))
        })
      }
    }
  }, async (request, reply) => {
    return alertsData;
  });

  // GET /feeds/pyth - Lectura Pyth
  fastify.get('/feeds/pyth', {
    schema: {
      querystring: z.object({
        symbol: z.string()
      }),
      response: {
        200: z.object({
          symbol: z.string(),
          price: z.number(),
          conf: z.number(),
          stalenessSec: z.number(),
          ok: z.boolean()
        })
      }
    }
  }, async (request, reply) => {
    const { symbol } = request.query as { symbol: string };
    
    // Simulación de datos de Pyth
    return {
      symbol,
      price: 3120.5,
      conf: 0.8,
      stalenessSec: 2,
      ok: true
    };
  });

  // POST /exec/clear-queue - Limpiar cola de ejecución
  fastify.post('/exec/clear-queue', {
    schema: {
      response: {
        200: z.object({
          success: z.boolean(),
          message: z.string()
        })
      }
    }
  }, async (request, reply) => {
    fastify.log.info('Clear queue requested');
    
    // Emitir evento al bus
    bus.emit('exec:clear-queue', { timestamp: Date.now() });
    
    return {
      success: true,
      message: 'Cola de ejecución limpiada'
    };
  });

  // GET /logs - Logs de ejecución
  fastify.get('/logs', {
    schema: {
      response: {
        200: z.object({
          logs: z.array(z.object({
            id: z.string(),
            level: z.string(),
            message: z.string(),
            service: z.string(),
            timestamp: z.string()
          }))
        })
      }
    }
  }, async (request, reply) => {
    return logsData;
  });
};

