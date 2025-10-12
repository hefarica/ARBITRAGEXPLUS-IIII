import type { FastifyInstance } from "fastify";
import { getCache, setCache } from "../redis";
import { getRoutes, getRouteById, updateRouteStatus } from "../utils/db";
import { withAuth } from "../security/auth";
import { RouteSchema } from "../types";

// Fast JSON serializers para mejor rendimiento


export async function routeRoutes(app: FastifyInstance) {
  app.get("/routes/live", async (request, reply) => {
    const cachedRoutes = await getCache<RouteSchema[]>("routes_live");
    if (cachedRoutes) {
      return { routes: cachedRoutes };
    }

    try {
      const routes = await getRoutes();
      await setCache("routes_live", routes, 60); // Cache por 1 minuto
      return { routes: routes };
    } catch (error) {
      app.log.error("Error al obtener rutas de la DB:", error);
      reply.code(500).send({ error: "Failed to load routes from DB" });
    }
  });

  app.get("/routes/top", async (request, reply) => {
    const cachedRoutes = await getCache<RouteSchema[]>("routes_top");
    if (cachedRoutes) {
      return { routes: cachedRoutes };
    }

    try {
      const routes = await getRoutes();
      // Aquí se aplicaría la lógica de filtrado y ordenamiento para el Top-N
      await setCache("routes_top", routes, 60); // Cache por 1 minuto
      return { routes: routes };
    } catch (error) {
      app.log.error("Error al obtener rutas top de la DB:", error);
      reply.code(500).send({ error: "Failed to load top routes from DB" });
    }
  });

  app.post("/routes/arm", { preHandler: withAuth }, async (request, reply) => {
    const { routeId, action } = request.body as { routeId: string, action: "arm" | "disarm" };
    if (!routeId || !action) {
      return reply.code(400).send({ error: "Missing routeId or action" });
    }

    try {
      const updatedRoute = await updateRouteStatus(routeId, action === "arm" ? "armed" : "disarmed");
      if (!updatedRoute) {
        return reply.code(404).send({ error: "Route not found" });
      }
      // Invalidar caché de rutas en vivo
      await setCache("routes_live", null, 0);
      return { message: `Route ${routeId} ${action}ed successfully`, route: updatedRoute[0] };
    } catch (error) {
      app.log.error(`Error al ${action}ar ruta ${routeId}:`, error);
      reply.code(500).send({ error: `Failed to ${action} route` });
    }
  });
}

