import type { FastifyInstance } from "fastify";
import { withAuth } from "../security/auth.js";
import { sendToMotor } from "../ws-client.js";
import { ConfigSchema } from "../types";
import { getCache, setCache, publishMessage } from "../redis";
import { readSheet } from "../sheets/sheets";

export async function configRoutes(app: FastifyInstance) {
  app.get("/config", async (request, reply) => {
    const cachedConfig = await getCache<ConfigSchema>("config");
    if (cachedConfig) {
      return cachedConfig;
    }

    try {
      const configValues = await readSheet("CONFIG!A1:B10"); // Ejemplo de rango
      const config = {
        thresholds: { gap: parseFloat(configValues[0][1]), roi: parseFloat(configValues[1][1]) },
        routes_enabled: configValues[2][1].split(","),
      };
      await setCache("config", config, 300); // Cache por 5 minutos
      return ConfigSchema.parse(config);
    } catch (error) {
      app.log.error("Error al obtener la configuración de Sheets:", error);
      reply.code(500).send({ error: "Failed to load config from Sheets" });
    }
  });

  app.post("/config/reload", {
    preHandler: withAuth
  }, async (req, rep) => {
    // Enviar señal al ts-motor para recargar configuración
    const sent = sendToMotor({ type: "config_reload" });
    
    if (!sent) {
      return rep.status(503).send({
        error: "Service unavailable",
        message: "Cannot communicate with ts-motor"
      });
    }
    
    return {
      ok: true,
      message: "Config reload request sent to ts-motor"
    };
  });

  app.put("/config", {
    preHandler: withAuth,
    schema: {
      body: {
        type: "object",
        properties: {
          enabledChains: { type: "array", items: { type: "string" } },
          maxGasPrice: { type: "string" },
          minProfitThreshold: { type: "string" },
          maxSlippage: { type: "string" }
        }
      }
    }
  }, async (req: any, rep) => {
    // Aquí guardarías la configuración en DB o Sheets
    // Por ahora, solo validamos y devolvemos OK
    
    return {
      ok: true,
      message: "Configuration updated",
      config: req.body
    };
  });
}

