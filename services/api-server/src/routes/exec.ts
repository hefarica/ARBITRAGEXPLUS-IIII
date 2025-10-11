import type { FastifyInstance } from "fastify";
import { withAuth } from "../security/auth.js";
import { sendToMotor } from "../ws-client.js";
import { getExecutions, getExecutionsForRoute } from "../db/queries.js";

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

  // Solicitar ejecución manual (requiere autenticación)
  app.post("/exec", {
    preHandler: withAuth,
    schema: {
      body: {
        type: "object",
        properties: {
          routeId: { type: "string" },
          amount: { type: "number", minimum: 0 }
        },
        required: ["routeId", "amount"]
      }
    }
  }, async (req: any, rep) => {
    const { routeId, amount } = req.body;
    
    // Enviar orden de ejecución al ts-motor
    const sent = sendToMotor({
      type: "exec_request",
      routeId,
      amount
    });
    
    if (!sent) {
      return rep.status(503).send({
        error: "Service unavailable",
        message: "Cannot communicate with ts-motor"
      });
    }
    
    return {
      ok: true,
      message: "Execution request sent",
      routeId,
      amount
    };
  });
}

