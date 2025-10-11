import type { FastifyInstance } from "fastify";
import { evalsForRoute } from "../db/queries.js";

export async function evalRoutes(app: FastifyInstance) {
  app.get("/routes/:routeId/evals", {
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
          limit: { type: "integer", minimum: 1, maximum: 1000 }
        }
      }
    }
  }, async (req: any, rep) => {
    const limit = req.query?.limit ? Number(req.query.limit) : 100;
    const rows = await evalsForRoute(req.params.routeId, limit);
    
    return {
      routeId: req.params.routeId,
      count: rows.length,
      evals: rows
    };
  });

  // Endpoint para obtener la última evaluación de una ruta
  app.get("/routes/:routeId/evals/latest", {
    schema: {
      params: {
        type: "object",
        properties: {
          routeId: { type: "string" }
        },
        required: ["routeId"]
      }
    }
  }, async (req: any, rep) => {
    const rows = await evalsForRoute(req.params.routeId, 1);
    
    if (rows.length === 0) {
      return rep.status(404).send({
        error: "Not found",
        message: `No evaluations found for route ${req.params.routeId}`
      });
    }
    
    return {
      routeId: req.params.routeId,
      eval: rows[0]
    };
  });
}

