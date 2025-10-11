import 'dotenv/config';
import { SheetsClient, ensureSheetExists } from "../../../shared/sheets-client.js";
import { db } from "../../ts-motor/src/db.js";
import { routeEvals } from "../../ts-motor/src/schema.js";
import { desc } from "drizzle-orm";
import * as Sentry from "@sentry/node";
import http from "http"; // Importar módulo http para el servidor de métricas
import { register, sheetsSyncSuccessTotal, sheetsSyncErrorsTotal, sheetsSyncDurationSeconds, sheetsSyncRowsSynced } from "./metrics.js";

// Inicializar Sentry
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.ENVIRONMENT || "development",
    tracesSampleRate: 1.0,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.Undici(),
    ],
  });
  console.log("[sheets-sync] Sentry initialized.");
} else {
  console.warn("[sheets-sync] Sentry DSN not provided. Sentry will not be initialized.");
}

const SPREADSHEET_ID = process.env.SPREADSHEET_ID!;
const metricsPort = Number(process.env.METRICS_PORT || 9093); // Puerto para métricas

async function syncRouteEvalsToSheets() {
  console.log("Sincronizando routeEvals desde la base de datos a Google Sheets...");

  if (!SPREADSHEET_ID) {
    const error = new Error("Error: SPREADSHEET_ID no está configurado en el archivo .env");
    console.error(error.message);
    Sentry.captureException(error);
    sheetsSyncErrorsTotal.inc({ error_type: "missing_spreadsheet_id" });
    return;
  }

  const syncStartTime = process.hrtime.bigint();
  try {
    await ensureSheetExists(SPREADSHEET_ID, "HISTÓRICO");
    const sheetsClient = new SheetsClient(SPREADSHEET_ID);

    const latestEvals = await db.select().from(routeEvals).orderBy(desc(routeEvals.ts)).limit(1000);

    if (latestEvals.length === 0) {
      console.log("No hay routeEvals para sincronizar.");
      sheetsSyncSuccessTotal.inc();
      sheetsSyncRowsSynced.set(0);
      return;
    }

    const header = ["routeId", "ts", "gainPct", "riskSigma", "sharpe", "dGdL", "binvar", "priority"];
    const rows = latestEvals.map(evalItem => [
      evalItem.routeId,
      evalItem.ts.toISOString(),
      evalItem.gainPct,
      evalItem.riskSigma,
      evalItem.sharpe,
      evalItem.dGdL,
      evalItem.binvar,
      evalItem.priority,
    ]);

    const valuesToWrite = [header, ...rows];

    await sheetsClient.writeRange("HISTÓRICO!A1", valuesToWrite);
    console.log(`Sincronizados ${latestEvals.length} routeEvals a la hoja 'HISTÓRICO' en Google Sheets.`);
    sheetsSyncSuccessTotal.inc(); // Incrementar contador de sincronizaciones exitosas
    sheetsSyncRowsSynced.set(latestEvals.length); // Establecer número de filas sincronizadas

  } catch (error: any) {
    console.error("Error durante la sincronización de routeEvals a Google Sheets:", error);
    Sentry.captureException(error);
    sheetsSyncErrorsTotal.inc({ error_type: error.name || "unknown" }); // Incrementar contador de errores
  } finally {
    const duration = Number(process.hrtime.bigint() - syncStartTime) / 1_000_000_000; // segundos
    sheetsSyncDurationSeconds.observe(duration);
  }
}

// Ejecutar la sincronización periódicamente
const SYNC_INTERVAL_MS = Number(process.env.SHEETS_SYNC_INTERVAL_MS || 60000); // Cada 1 minuto por defecto
setInterval(syncRouteEvalsToSheets, SYNC_INTERVAL_MS);
syncRouteEvalsToSheets().catch((e) => {
  console.error("[sheets-sync] Fatal error during initial sync:", e);
  Sentry.captureException(e);
  sheetsSyncErrorsTotal.inc({ error_type: "initial_sync_failure" });
});

// Servidor HTTP para exponer métricas de Prometheus
const metricsServer = http.createServer(async (req, res) => {
  if (req.url === "/metrics") {
    res.setHeader("Content-Type", register.contentType);
    res.end(await register.metrics());
  } else {
    res.writeHead(404).end("Not Found");
  }
});

metricsServer.listen(metricsPort, () => {
  console.log(`[sheets-sync] Prometheus metrics exposed on http://localhost:${metricsPort}/metrics`);
});

console.log("sheets-sync service iniciado. Sincronizando routeEvals cada", SYNC_INTERVAL_MS / 1000, "segundos.");

