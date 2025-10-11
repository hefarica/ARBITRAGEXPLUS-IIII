import { pgTable, serial, text, boolean, timestamp, numeric, integer, index, uniqueIndex } from "drizzle-orm/pg-core";

export const routes = pgTable("routes", {
  id: serial("id").primaryKey(),
  routeId: text("route_id").notNull(),
  baseAsset: text("base_asset").notNull(),
  quoteAsset: text("quote_asset").notNull(),
  chainA: text("chain_a").notNull(),
  chainB: text("chain_b").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  routeIdIdx: uniqueIndex("routes_route_id_idx").on(t.routeId)
}));

export const routeEvals = pgTable("route_evals", {
  id: serial("id").primaryKey(),
  routeId: text("route_id").notNull(),
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
  gainPct: text("gain_pct").notNull(),
  riskSigma: text("risk_sigma").notNull(),
  sharpe: text("sharpe").notNull(),
  dGdL: text("dgdL").notNull(),
  binvar: integer("binvar").notNull(),
  priority: integer("priority").notNull(),
}, (t) => ({
  routeTsIdx: index("route_evals_route_ts_idx").on(t.routeId, t.ts),
  priorityIdx: index("route_evals_priority_idx").on(t.priority),
}));

export const executions = pgTable("executions", {
  id: serial("id").primaryKey(),
  routeId: text("route_id").notNull(),
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
  txHash: text("tx_hash"),
  status: text("status").notNull(), // sent, confirmed, reverted, skipped
  reason: text("reason"),
  gasUsed: text("gas_used"),
  profitActual: text("profit_actual"),
}, (t) => ({
  routeIdIdx: index("executions_route_id_idx").on(t.routeId),
  tsIdx: index("executions_ts_idx").on(t.ts),
  statusIdx: index("executions_status_idx").on(t.status),
}));

