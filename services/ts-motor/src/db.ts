import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL missing");

export const client = new Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false } // Aceptar certificados autofirmados o no válidos
});

await client.connect();
export const db = drizzle(client);
