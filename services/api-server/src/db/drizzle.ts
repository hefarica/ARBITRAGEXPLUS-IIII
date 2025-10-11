import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../env.js";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: env.DATABASE_URL.includes("sslmode=require") ? { rejectUnauthorized: false } : false,
  max: 20, // Pool size
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const db = drizzle(pool);

// Health check
pool.on("error", (err) => {
  console.error("[api-server] Unexpected database error:", err);
});

pool.on("connect", () => {
  console.log("[api-server] Database connection established");
});

