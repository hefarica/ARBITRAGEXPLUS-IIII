import type { FastifyInstance } from "fastify";
import { listRoutes, latestEvals } from "../db/queries.js";
import fastJson from "fast-json-stringify";
import { getRedis } from "../redis.js";

// Fast JSON serializers para mejor rendimiento
const routesSerializer = fastJson({
  title: "Routes",
  type: "object",
  properties: {
    routes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "integer" },
          routeId: { type: "string" },
          baseAsset: { type: "string" },
          quoteAsset: { type: "string" },
          chainA: { type: "string" },
          chainB: { type: "string" },
          active: { type: "boolean" },
          createdAt: { type: "string" }
        }
      }
    }
  }
});

const topRoutesSerializer = fastJson({
  title: "TopRoutes",
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: true
      }
    }
  }
});

export async function routeCatalog(app: FastifyInstance) {
  app.get("/routes", {
    schema: {
      querystring: {
        type: "object",
        properties: {
          active: { type: "string", enum: ["0", "1"] }
        }
      }
    }
  }, async (req: any, rep) => {
    const active = req.query?.active === "1" ? true : req.query?.active === "0" ? false : undefined;
    const rows = await listRoutes(active);
    
    const response = { routes: rows };
    rep.type("application/json").send(routesSerializer(response));
  });

  // Último snapshot por prioridad (para dashboard)
  app.get("/routes/top", {
    schema: {
      querystring: {
        type: "object",
        properties: {
          limit: { type: "integer", minimum: 1, maximum: 100 }
        }
      }
    }
  }, async (req: any, rep) => {
    const limit = req.query?.limit ? Number(req.query.limit) : 10;
    const result = await latestEvals(limit);
    const items = result.rows ?? result;
    
    const response = { items };
    rep.type("application/json").send(topRoutesSerializer(response));
  });

  app.get("/routes/live", async () => {
    const redis = await getRedis();
    const routes = await redis.get("arbitrage:routes:final");
    return routes ? JSON.parse(routes) : [];
  });
}

