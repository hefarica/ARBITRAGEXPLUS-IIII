import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { bus } from "../event-bus.js";
import { env } from "../env.js";
import { getRedis } from "../redis.js";
import { getSheetsClient } from "../sheets/sheets-client.js";

/**
 * Endpoints para la integración con Google Sheets (cerebro del sistema)
 */

// Esquemas de validación
const PushConfigSchema = z.object({
  spreadsheetId: z.string(),
  trigger: z.enum(["manual", "auto"]),
  range: z.string().optional() // Añadir rango para 60_CONFIG_EXPORT
});

const RefreshPoolsSchema = z.object({
  spreadsheetId: z.string()
});

const SyncThresholdsSchema = z.object({
  spreadsheetId: z.string()
});

export const sheetsRoutes: FastifyPluginAsync = async (fastify) => {
  
  // POST /sheets/push-config
  fastify.post("/sheets/push-config", {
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
    const { spreadsheetId, trigger, range } = request.body as z.infer<typeof PushConfigSchema>;
    
    fastify.log.info({ spreadsheetId, trigger, range }, "Push config requested");
    
    try {
      const sheets = await getSheetsClient();
      const configRange = range || "60_CONFIG_EXPORT!A:B"; // Rango por defecto
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: configRange,
      });

      const values = response.data.values;
      if (!values || values.length === 0) {
        throw new Error("No data found in the specified range.");
      }

      const config = values.reduce((acc: { [key: string]: string }, row: string[]) => {
        if (row.length >= 2) {
          acc[row[0]] = row[1];
        }
        return acc;
      }, {});

      const redis = await getRedis();
      await redis.set("arbitrage:config", JSON.stringify(config));
      await redis.set("arbitrage:config:checksum", "TODO_GENERATE_CHECKSUM"); // Placeholder para checksum

      bus.emit("sheets:push-config", { spreadsheetId, trigger, timestamp: Date.now(), config });
      
      return {
        success: true,
        message: "Configuración leída de Sheets y enviada a Redis",
        version: `v${Date.now()}`
      };
    } catch (error: any) {
      fastify.log.error({ error: error.message, stack: error.stack }, "Error pushing config from Sheets");
      reply.status(500).send({
        success: false,
        message: `Error al procesar la configuración: ${error.message}`
      });
    }
  });

  // POST /sheets/refresh-pools
  fastify.post("/sheets/refresh-pools", {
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
    
    fastify.log.info({ spreadsheetId }, "Refresh pools requested");
    
    // Emitir evento al bus para que el Python Collector repueble las hojas
    bus.emit("sheets:refresh-pools", { spreadsheetId, timestamp: Date.now() });
    
    return {
      success: true,
      message: "Actualización de pools iniciada"
    };
  });

  // POST /sheets/sync-thresholds
  fastify.post("/sheets/sync-thresholds", {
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
    
    fastify.log.info({ spreadsheetId }, "Sync thresholds requested");
    
    // Emitir evento al bus
    bus.emit("sheets:sync-thresholds", { spreadsheetId, timestamp: Date.now() });
    
    return {
      success: true,
      message: "Sincronización de thresholds iniciada"
    };
  });

  // GET /status - Estado de servicios (Este endpoint ya está en routes/status.ts, se elimina de aquí)
  // fastify.get("/status", { ... });

  // GET /routes/live - Rutas armadas (Este endpoint ya está en routes/routes.ts, se elimina de aquí)
  // fastify.get("/routes/live", { ... });

  // GET /rpc/latency - Latencias RPC (Este endpoint ya está en routes/rpc.ts, se elimina de aquí)
  // fastify.get("/rpc/latency", { ... });

  // GET /alerts - Alertas (Este endpoint ya está en routes/alerts.ts, se elimina de aquí)
  // fastify.get("/alerts", { ... });

  // GET /feeds/pyth - Lectura Pyth (Este endpoint ya está en routes/pyth.ts, se elimina de aquí)
  // fastify.get("/feeds/pyth", { ... });

  // POST /exec/clear-queue - Limpiar cola de ejecución
  fastify.post("/exec/clear-queue", {
    schema: {
      response: {
        200: z.object({
          success: z.boolean(),
          message: z.string()
        })
      }
    }
  }, async (request, reply) => {
    fastify.log.info("Clear queue requested");
    
    // Emitir evento al bus
    bus.emit("exec:clear-queue", { timestamp: Date.now() });
    
    return {
      success: true,
      message: "Cola de ejecución limpiada"
    };
  });

  // GET /logs - Logs de ejecución (Este endpoint no está en el checklist del BFF, se mantiene como placeholder si es necesario)
  fastify.get("/logs", {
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
    // return logsData; // Necesitaría una fuente de datos para esto
    return { logs: [] };
  });
};

