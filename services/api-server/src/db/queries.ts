import { db } from "./drizzle.js";
import { routes, routeEvals, executions } from "./schema.js";
import { desc, eq, and, sql } from "drizzle-orm";

// Caché en memoria para consultas frecuentes
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5000; // 5 segundos

function getCached<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: any) {
  cache.set(key, { data, timestamp: Date.now() });
}

export async function listRoutes(active?: boolean) {
  const cacheKey = `routes:${active}`;
  const cached = getCached<any[]>(cacheKey);
  if (cached) return cached;

  let result;
  if (active === undefined) {
    result = await db.select().from(routes);
  } else {
    result = await db.select().from(routes).where(eq(routes.active, active));
  }

  setCache(cacheKey, result);
  return result;
}

export async function latestEvals(limit = 20) {
  const cacheKey = `latestEvals:${limit}`;
  const cached = getCached<any>(cacheKey);
  if (cached) return cached;

  // Último registro por routeId, ordenado por priority ASC, ts DESC
  const result = await db.execute(sql`
    with last as (
      select distinct on (route_id) *
      from ${routeEvals}
      order by route_id, ts desc
    )
    select * from last
    order by priority asc, ts desc
    limit ${limit}
  `);

  setCache(cacheKey, result);
  return result;
}

export async function evalsForRoute(routeId: string, limit = 100) {
  const cacheKey = `evalsForRoute:${routeId}:${limit}`;
  const cached = getCached<any[]>(cacheKey);
  if (cached) return cached;

  const result = await db.select().from(routeEvals)
    .where(eq(routeEvals.routeId, routeId))
    .orderBy(desc(routeEvals.ts))
    .limit(limit);

  setCache(cacheKey, result);
  return result;
}

export async function insertEval(row: {
  routeId: string,
  gainPct: string,
  riskSigma: string,
  sharpe: string,
  dGdL: string,
  binvar: number,
  priority: number
}) {
  return db.insert(routeEvals).values(row);
}

export async function insertExecution(row: {
  routeId: string,
  txHash?: string,
  status: string,
  reason?: string,
  gasUsed?: string,
  profitActual?: string
}) {
  return db.insert(executions).values(row);
}

export async function getExecutions(limit = 50) {
  const cacheKey = `executions:${limit}`;
  const cached = getCached<any[]>(cacheKey);
  if (cached) return cached;

  const result = await db.select().from(executions)
    .orderBy(desc(executions.ts))
    .limit(limit);

  setCache(cacheKey, result);
  return result;
}

export async function getExecutionsForRoute(routeId: string, limit = 20) {
  return db.select().from(executions)
    .where(eq(executions.routeId, routeId))
    .orderBy(desc(executions.ts))
    .limit(limit);
}

// Batch insert para optimización
const evalQueue: any[] = [];
const execQueue: any[] = [];

export function enqueueEval(eval: any) {
  evalQueue.push(eval);
}

export function enqueueExecution(exec: any) {
  execQueue.push(exec);
}

// Procesamiento de batches
setInterval(async () => {
  if (evalQueue.length > 0) {
    const batch = evalQueue.splice(0, 500);
    try {
      await db.insert(routeEvals).values(batch);
      console.log(`[api-server] Inserted ${batch.length} evals in batch`);
    } catch (e) {
      console.error("[api-server] Error inserting eval batch:", e);
    }
  }

  if (execQueue.length > 0) {
    const batch = execQueue.splice(0, 500);
    try {
      await db.insert(executions).values(batch);
      console.log(`[api-server] Inserted ${batch.length} executions in batch`);
    } catch (e) {
      console.error("[api-server] Error inserting execution batch:", e);
    }
  }
}, 300); // Cada 300ms

