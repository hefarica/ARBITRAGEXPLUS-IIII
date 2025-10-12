import type { FastifyInstance } from "fastify";
import { AlertSchema } from "../types";
import { sendTelegramNotification } from "../utils/notifications/telegram";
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



  app.post("/alerts/notify", async (request, reply) => {
    const { message } = request.body as { message: string };
    if (!message) {
      return reply.code(400).send({ error: "Missing message for notification" });
    }

    try {
      await sendTelegramNotification(message);
      return { success: true, message: "Telegram notification sent" };
    } catch (error) {
      app.log.error("Error sending Telegram notification:", error);
      reply.code(500).send({ error: "Failed to send Telegram notification" });
    }
  });

