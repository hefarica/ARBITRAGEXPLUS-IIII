import type { FastifyInstance } from "fastify";
import { withAuth } from "../security/auth.js";
import { sendToMotor } from "../ws-client.js";
import { getExecutions, getExecutionsForRoute } from "../db/queries.js";
import i18n from "../i18n";

export async function execRoutes(app: FastifyInstance) {
  // Obtener historial de ejecuciones
  app.get("/executions", {
    schema: {
      querystring: {
        type: "object",
        properties: {
          limit: { type: "integer", minimum: 1, maximum: 200 }
        }
      }
    }
  }, async (req: any, rep) => {
    const limit = req.query?.limit ? Number(req.query.limit) : 50;
    const executions = await getExecutions(limit);
    
    return {
      count: executions.length,
      executions
    };
  });

  // Obtener ejecuciones de una ruta específica
  app.get("/executions/:routeId", {
    schema: {
      params: {
        type: "object",
        properties: {
          routeId: { type: "string" }
        },
        required: ["routeId"]
      },
      querystring: {
        type: "object",
        properties: {
          limit: { type: "integer", minimum: 1, maximum: 100 }
        }
      }
    }
  }, async (req: any, rep) => {
    const limit = req.query?.limit ? Number(req.query.limit) : 20;
    const executions = await getExecutionsForRoute(req.params.routeId, limit);
    
    return {
      routeId: req.params.routeId,
      count: executions.length,
      executions
    };
  });

  app.post("/exec/queue", { preHandler: withAuth }, async (req, rep) => {
    const payload = req.body; // El payload debería ser validado con un esquema Zod
    const sent = sendToMotor({ type: "manual_execution", payload });

    if (!sent) {
      return rep.status(503).send({ error: i18n.t("service_unavailable_motor") });
    }

    return { ok: true, message: "Manual execution request sent to ts-motor" };
  });

  app.post("/exec/clear", { preHandler: withAuth }, async (req, rep) => {
    const sent = sendToMotor({ type: "clear_queue" });

    if (!sent) {
      return rep.status(503).send({ error: i18n.t("service_unavailable_motor") });
    }

    return { ok: true, message: "Clear queue request sent to ts-motor" };
  });
}

