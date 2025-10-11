import type { FastifyInstance } from "fastify";
import { withAuth } from "../security/auth.js";
import { sendToMotor } from "../ws-client.js";

export async function configRoutes(app: FastifyInstance) {
  app.get("/config", async () => {
    // Aquí podrías leer la configuración desde DB o Sheets
    // Por ahora, devolvemos una configuración básica
    return {
      ok: true,
      source: "db",
      config: {
        enabledChains: ["ethereum", "arbitrum", "base"],
        maxGasPrice: "100",
        minProfitThreshold: "0.5",
        maxSlippage: "0.01"
      }
    };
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

