import "dotenv/config";

export const env = {
  API_PORT: parseInt(process.env.API_PORT || "7080", 10),
  DATABASE_URL: process.env.DATABASE_URL || "",
  TS_MOTOR_WS_URL: process.env.TS_MOTOR_WS_URL || "ws://127.0.0.1:7071",
  API_JWT_SECRET: process.env.API_JWT_SECRET || "change_me",
  API_KEY: process.env.API_KEY || "super_secret_api_key", // Change this in production!
  CORS_ORIGIN: process.env.CORS_ORIGIN || "*",

  // Sheets (opcionales si BFF empuja)
  GOOGLE_SERVICE_ACCOUNT_EMAIL: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || "",
  GOOGLE_SERVICE_ACCOUNT_KEY_BASE64: process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64 || "",
  GSHEET_ID: process.env.GSHEET_ID || "",
  GSHEET_RANGE_HOJA5: process.env.GSHEET_RANGE_HOJA5 || "HISTÓRICO!A1:L2000",
  SHEETS_PUSH_INTERVAL_MS: parseInt(process.env.SHEETS_PUSH_INTERVAL_MS || "10000", 10),

  // Redis
  REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",
  REDIS_PASSWORD: process.env.REDIS_PASSWORD || "",
  REDIS_DATABASE: parseInt(process.env.REDIS_DATABASE || "0", 10),
  REDIS_CACHE_TTL: parseInt(process.env.REDIS_CACHE_TTL || "300", 10),
  REDIS_PUBSUB_ENABLED: process.env.REDIS_PUBSUB_ENABLED === "true",

  // Performance tuning
  ENABLE_MSGPACK: process.env.ENABLE_MSGPACK === "true",
  ENABLE_UDS: process.env.ENABLE_UDS === "true",
  DB_BATCH_INTERVAL_MS: parseInt(process.env.DB_BATCH_INTERVAL_MS || "300", 10),
  CACHE_TTL_MS: parseInt(process.env.CACHE_TTL_MS || "5000", 10),

  // Sentry
  SENTRY_DSN: process.env.SENTRY_DSN || "",
  ENVIRONMENT: process.env.ENVIRONMENT || "development"
};

// Validación básica
if (!env.DATABASE_URL) {
  console.warn("[api-server] WARNING: DATABASE_URL not set");
}

if (env.API_JWT_SECRET === "change_me") {
  console.warn("[api-server] WARNING: Using default JWT secret. Change this in production!");
}

