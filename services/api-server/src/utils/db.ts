import { db } from "../../../../db";
import * as schema from "../../../../db/schema";
import { eq } from "drizzle-orm";

export async function getRoutes() {
  return db.query.routes.findMany();
}

export async function getPools() {
  return db.query.pools.findMany();
}

export async function getDexes() {
  return db.query.dexes.findMany();
}

export async function getAssets() {
  return db.query.assets.findMany();
}

export async function getAlerts() {
  return db.query.alerts.findMany();
}

export async function getRouteById(routeId: string) {
  return db.query.routes.findFirst({
    where: eq(schema.routes.routeId, routeId),
  });
}

export async function updateRouteStatus(routeId: string, status: string) {
  return db.update(schema.routes)
    .set({ estado: status, updatedAt: new Date() })
    .where(eq(schema.routes.routeId, routeId))
    .returning();
}

