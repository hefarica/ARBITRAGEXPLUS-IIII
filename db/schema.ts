import { pgTable, serial, text, timestamp, boolean, doublePrecision, integer } from "drizzle-orm/pg-core";

export const routes = pgTable("routes", {
  id: serial("id").primaryKey(),
  routeId: text("route_id").notNull().unique(),
  path: text("path").notNull(),
  hops: integer("hops").notNull(),
  chains: text("chains").array().notNull(),
  dexes: text("dexes").array().notNull(),
  gapPct: doublePrecision("gap_pct").notNull(),
  roiNetoPct: doublePrecision("roi_neto_pct").notNull(),
  sharpe: doublePrecision("sharpe").notNull(),
  dgdl: doublePrecision("dgdl").notNull(),
  fillProb: doublePrecision("fill_prob").notNull(),
  priority: integer("priority").notNull(),
  estado: text("estado").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const pools = pgTable("pools", {
  id: serial("id").primaryKey(),
  address: text("address").notNull().unique(),
  token0: text("token0").notNull(),
  token1: text("token1").notNull(),
  tvlUsd: doublePrecision("tvl_usd").notNull(),
  volume24h: doublePrecision("volume_24h").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const dexes = pgTable("dexes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  chainId: text("chain_id").notNull(),
  status: text("status").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  symbol: text("symbol").notNull().unique(),
  address: text("address").notNull(),
  decimals: integer("decimals").notNull(),
  chainId: text("chain_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const executions = pgTable("executions", {
  id: serial("id").primaryKey(),
  routeId: text("route_id").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  profitUsd: doublePrecision("profit_usd").notNull(),
  txHash: text("tx_hash").unique(),
  status: text("status").notNull(), // e.g., 'success', 'failed', 'pending'
  details: text("details"),
});

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  message: text("message").notNull(),
  service: text("service").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  readStatus: text("read_status").default("unread").notNull(),
});

