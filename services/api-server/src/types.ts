import { z } from 'zod';

export const RouteSchema = z.object({
  route_id: z.string(),
  path: z.string(),
  hops: z.number(),
  chains: z.array(z.string()),
  dexes: z.array(z.string()),
  gap_pct: z.number(),
  roi_neto_pct: z.number(),
  sharpe: z.number(),
  dgdl: z.number(),
  fillProb: z.number(),
  priority: z.number(),
  estado: z.string(),
});

export const PoolSchema = z.object({
  id: z.string(),
  address: z.string(),
  token0: z.string(),
  token1: z.string(),
  tvl_usd: z.number(),
  volume_24h: z.number(),
});

export const DexSchema = z.object({
  id: z.string(),
  name: z.string(),
  chain_id: z.string(),
  status: z.string(),
});

export const AssetSchema = z.object({
  id: z.string(),
  symbol: z.string(),
  address: z.string(),
  decimals: z.number(),
  chain_id: z.string(),
});

export const AlertSchema = z.object({
  id: z.string(),
  type: z.string(),
  message: z.string(),
  service: z.string(),
  timestamp: z.string().datetime(),
  readStatus: z.string().optional(),
});

export const HealthSchema = z.object({
  status: z.string(),
  timestamp: z.string().datetime(),
  dependencies: z.record(z.string(), z.object({
    status: z.string(),
    latency_ms: z.number().optional(),
  })).optional(),
});

export const ConfigSchema = z.object({
  thresholds: z.record(z.string(), z.number()),
  routes_enabled: z.array(z.string()),
  // Añadir más campos de configuración según sea necesario
});

