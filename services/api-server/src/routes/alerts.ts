import type { FastifyInstance } from "fastify";
import { AlertSchema } from "../types";
import { getCache, setCache } from "../redis";
import { getAlerts } from "../utils/db";

export async function alertsRoutes(app: FastifyInstance) {
  app.get("/alerts", async (request, reply) => {
    const cachedAlerts = await getCache<AlertSchema[]>("alerts");
    if (cachedAlerts) {
      return { alerts: cachedAlerts };
    }

    try {
      const alerts = await getAlerts();
      await setCache("alerts", alerts, 60); // Cache por 1 minuto
      return { alerts: alerts };
    } catch (error) {
      app.log.error("Error al obtener alertas de la DB:", error);
      reply.code(500).send({ error: "Failed to load alerts from DB" });
    }
  });
}

