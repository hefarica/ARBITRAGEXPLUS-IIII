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

// Estado simulado de servicios (en producción, esto vendría de Redis o heartbeats reales)
let servicesStatus = {
  services: [
    { name: 'SHEETS', state: 'ACTIVO', lastHeartbeat: new Date().toISOString(), latencyMs: 0 },
    { name: 'GAS', state: 'ACTIVO', lastHeartbeat: new Date().toISOString(), latencyMs: 0 },
    { name: 'BFF', state: 'ACTIVO', lastHeartbeat: new Date().toISOString(), latencyMs: 0 },
    { name: 'REDIS', state: 'ACTIVO', lastHeartbeat: new Date().toISOString(), latencyMs: 0 },
    { name: 'RUST', state: 'ACTIVO', lastHeartbeat: new Date().toISOString(), latencyMs: 0 },
    { name: 'TS_EXEC', state: 'ACTIVO', lastHeartbeat: new Date().toISOString(), latencyMs: 0 },
    { name: 'PYTHON', state: 'ACTIVO', lastHeartbeat: new Date().toISOString(), latencyMs: 0 },
    { name: 'CHAIN', state: 'ACTIVO', lastHeartbeat: new Date().toISOString(), latencyMs: 0 }
  ]
};

// Rutas simuladas (en producción, esto vendría de Redis o del motor Rust)
let routesData = {
  routes: [
    {
      rutaId: 'R1',
      path: 'ETH → USDC → ETH',
      hops: 2,
      chains: ['Ethereum'],
      dexes: ['UniswapV3', 'SushiSwap'],
      gapPct: 0.45,
      roiNetoPct: 0.38,
      sharpe: 2.1,
      dgdl: 0.012,
      fillProbPct: 92,
      priority: 95,
      estado: 'ARMADO'
    },
    {
      rutaId: 'R2',
      path: 'WBNB → BUSD → WBNB',
      hops: 2,
      chains: ['BSC'],
      dexes: ['PancakeSwapV3', 'BiSwap'],
      gapPct: 0.52,
      roiNetoPct: 0.44,
      sharpe: 2.3,
      dgdl: 0.015,
      fillProbPct: 88,
      priority: 92,
      estado: 'ARMADO'
    }
  ]
};

// Latencias RPC simuladas
let rpcLatencyData = {
  items: [
    { chainId: 1, name: 'Ethereum', provider: 'PublicNode', region: 'ohio', latencyMs: 45, status: 'ACTIVO' },
    { chainId: 1, name: 'Ethereum', provider: 'LlamaNodes', region: 'virginia', latencyMs: 52, status: 'ACTIVO' },
    { chainId: 56, name: 'BSC', provider: 'PublicNode', region: 'ohio', latencyMs: 38, status: 'ACTIVO' },
    { chainId: 137, name: 'Polygon', provider: 'PublicNode', region: 'saopaulo', latencyMs: 68, status: 'ACTIVO' }
  ]
};

// Alertas simuladas
let alertsData = {
  alerts: [
    { ts: new Date().toISOString(), severity: 'Medio', source: 'PYTH', message: 'Staleness detectado en ETH/USD', action: 'Revisar feed' },
    { ts: new Date().toISOString(), severity: 'Bajo', source: 'RPC', message: 'Latencia elevada en Polygon', action: 'Cambiar a backup RPC' }
  ]
};

// Logs simulados
let logsData = {
  logs: [
    { id: 'L1', level: 'INFO', message: 'Ejecución exitosa de ruta R1', service: 'TS_EXEC', timestamp: new Date().toISOString() },
    { id: 'L2', level: 'WARN', message: 'Slippage alto detectado en ruta R2', service: 'TS_EXEC', timestamp: new Date().toISOString() }
  ]
};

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
    // Actualizar heartbeat del BFF
    const bffService = servicesStatus.services.find(s => s.name === 'BFF');
    if (bffService) {
      bffService.lastHeartbeat = new Date().toISOString();
    }
    
    return servicesStatus;
  });

  // GET /routes/live - Rutas armadas
  fastify.get('/routes/live', {
    schema: {
      response: {
        200: z.object({
          routes: z.array(z.object({
            rutaId: z.string(),
            path: z.string(),
            hops: z.number(),
            chains: z.array(z.string()),
            dexes: z.array(z.string()),
            gapPct: z.number(),
            roiNetoPct: z.number(),
            sharpe: z.number(),
            dgdl: z.number(),
            fillProbPct: z.number(),
            priority: z.number(),
            estado: z.string()
          }))
        })
      }
    }
  }, async (request, reply) => {
    return routesData;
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

