import { pgTable, serial, text, timestamp, numeric, integer, boolean } from "drizzle-orm/pg-core";

export const routes = pgTable("routes", {
  id: serial("id").primaryKey(),
  routeId: text("route_id").notNull(),          // R01, R02, ...
  baseAsset: text("base_asset").notNull(),
  quoteAsset: text("quote_asset").notNull(),
  chainA: text("chain_a").notNull(),
  chainB: text("chain_b").notNull(),
  active: boolean("active").notNull().default(true)
});

export const routeEvals = pgTable("route_evals", {
  id: serial("id").primaryKey(),
  routeId: text("route_id").notNull(),
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
  gainPct: numeric("gain_pct").notNull(),       // Ganancia Esperada (%)
  riskSigma: numeric("risk_sigma").notNull(),   // Riesgo (σ)
  sharpe: numeric("sharpe").notNull(),          // Sharpe Ratio
  dGdL: numeric("dgdL").notNull(),              // Derivada dG/dL
  binvar: integer("binvar").notNull(),          // 0/1 resultado solver
  priority: integer("priority").notNull()       // ranking
});
