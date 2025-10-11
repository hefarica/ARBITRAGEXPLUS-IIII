import { google } from "googleapis";
import { env } from "../env.js";
import { latestEvals } from "../db/queries.js";
import { Buffer } from "node:buffer";

function getSheetsClient() {
  if (!env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64) {
    return null;
  }

  try {
    const private_key = Buffer.from(env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64, "base64").toString("utf8");
    const jwt = new google.auth.JWT({
      email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: private_key,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    
    return google.sheets({ version: "v4", auth: jwt });
  } catch (e) {
    console.error("[api-server] Error creating Sheets client:", e);
    return null;
  }
}

export async function startSheetsPushLoop() {
  const sheets = getSheetsClient();
  
  if (!sheets) {
    console.warn("[api-server] Sheets writer disabled (missing credentials)");
    return;
  }

  if (!env.GSHEET_ID) {
    console.warn("[api-server] Sheets writer disabled (missing GSHEET_ID)");
    return;
  }

  console.log(`[api-server] Starting Sheets writer (interval: ${env.SHEETS_PUSH_INTERVAL_MS}ms)`);

  async function tick() {
    try {
      const result = await latestEvals(50);
      const rows = result.rows ?? result;

      const values = [
        [
          "Ruta ID",
          "Timestamp",
          "Ganancia (%)",
          "Riesgo (σ)",
          "Sharpe Ratio",
          "dG/dL",
          "Variable Binaria",
          "Prioridad",
          "Estado"
        ]
      ];

      for (const r of rows) {
        values.push([
          r.route_id || "",
          r.ts ? new Date(r.ts).toISOString() : "",
          r.gain_pct || "",
          r.risk_sigma || "",
          r.sharpe || "",
          r.dgdl || "",
          r.binvar !== undefined ? r.binvar : "",
          r.priority !== undefined ? r.priority : "",
          r.binvar === 1 ? "SELECCIONADO" : "NO SELECCIONADO"
        ]);
      }

      await sheets.spreadsheets.values.update({
        spreadsheetId: env.GSHEET_ID,
        range: env.GSHEET_RANGE_HOJA5,
        valueInputOption: "RAW",
        requestBody: { values }
      });

      console.log(`[api-server] Sheets updated with ${rows.length} rows`);
    } catch (e) {
      console.error("[api-server] Sheets tick error:", e);
    } finally {
      setTimeout(tick, env.SHEETS_PUSH_INTERVAL_MS);
    }
  }

  // Iniciar el primer tick
  tick();
}

