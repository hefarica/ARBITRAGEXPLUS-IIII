import { google } from 'googleapis';
import { bus } from './bus.js';
import * as fs from 'fs';
import WebSocket from 'ws'; // Importar WebSocket para el tipo

const GOOGLE_APPLICATION_CREDENTIALS_PATH = process.env.GOOGLE_APPLICATION_CREDENTIALS!;

export async function loadThresholds(sheetId: string) {
  if (!GOOGLE_APPLICATION_CREDENTIALS_PATH) {
    throw new Error('Missing env: GOOGLE_APPLICATION_CREDENTIALS');
  }
  const credentials = JSON.parse(fs.readFileSync(GOOGLE_APPLICATION_CREDENTIALS_PATH, 'utf8'));
  const auth = new google.auth.GoogleAuth({ credentials, scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'] });
  const sheets = google.sheets({ version: 'v4', auth });
  const r = await sheets.spreadsheets.values.get({ spreadsheetId: sheetId, range: 'PARÁMETROS DE ARBITRAJE!B2:B13' });
  return (r.data.values || []).flat().map(Number);
}

export async function runWatcher(sheetId: string, tsMotorWs: WebSocket) {
  // Cargar umbrales inicialmente y luego cada 60 segundos
  await loadThresholds(sheetId);
  setInterval(async () => { await loadThresholds(sheetId); }, 60_000);

  // Simulación de señales (se reemplazará con lógica real de Pyth)
  setInterval(() => {
    const now = Date.now();
    const signal = {
      type: "signal",
      routeId: `R${now}`,
      gainPct: Math.random() * 2, // Simulación de ganancia
      riskSigma: Math.random() * 0.1, // Simulación de riesgo
      sharpe: Math.random() * 1000, // Simulación de Sharpe Ratio
      dGdL: Math.random() * 100 // Simulación de dG/dL
    };

    if (tsMotorWs.readyState === WebSocket.OPEN) {
      tsMotorWs.send(JSON.stringify(signal));
    } else {
      console.warn("ts-motor WebSocket is not open. Signal not sent.");
    }
    // bus.emit('signals.best', m); // Ya no se emite al bus local
  }, 5);
}

