import 'dotenv/config';
import { WebSocketServer } from 'ws';
import { runWatcher } from './pyth.js';
import { bus } from './bus.js';
import { spawn } from 'child_process';
import WebSocket from 'ws';
import * as Sentry from "@sentry/node";
import http from "http"; // Importar módulo http para el servidor de métricas
import { register, activeRoutesMonitored } from "./metrics.js";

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
  console.log("[pyth-signal-watcher] Sentry initialized.");
} else {
  console.warn("[pyth-signal-watcher] Sentry DSN not provided. Sentry will not be initialized.");
}

const wss = new WebSocketServer({ port: Number(process.env.WS_PORT || 8088) });
wss.on('connection', (ws) => {
  const f = (m: any) => ws.readyState === 1 && ws.send(JSON.stringify({ topic: 'signals.best', data: m }));
  bus.on('signals.best', f);
  ws.on('close', () => bus.off('signals.best', f));
});

wss.on("error", (error) => {
  console.error("[pyth-signal-watcher] WebSocketServer error:", error);
  Sentry.captureException(error);
});

async function getSheetDataFromPython(): Promise<string> {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python3', ['../../scripts/gsheets_client/main.py']);
    let data = '';
    let error = '';

    pythonProcess.stdout.on('data', (chunk) => {
      data += chunk.toString();
    });

    pythonProcess.stderr.on('data', (chunk) => {
      error += chunk.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        const err = new Error(`Python script exited with code ${code}: ${error}`);
        console.error(err.message);
        Sentry.captureException(err);
        return reject(err);
      }
      resolve(data);
    });
  });
}

async function startPythWatcher() {
  try {
    console.log('Fetching initial sheet data from Python script...');
    const sheetData = await getSheetDataFromPython();
    console.log('Sheet data received from Python script:', sheetData);

    // Conectar a ts-motor
    const tsMotorWsUrl = process.env.TS_MOTOR_WS_URL || 'ws://localhost:7071';
    const tsMotorWs = new WebSocket(tsMotorWsUrl);

    tsMotorWs.onopen = () => {
      console.log(`Connected to ts-motor at ${tsMotorWsUrl}`);
    };

    tsMotorWs.onerror = (error) => {
      console.error(`ts-motor WebSocket error:`, error);
      Sentry.captureException(error);
    };

    tsMotorWs.onclose = () => {
      console.log(`Disconnected from ts-motor at ${tsMotorWsUrl}`);
      // Implementar lógica de reconexión si es necesario
    };

    runWatcher(process.env.SPREADSHEET_ID!, tsMotorWs);
    console.log('Pyth Signal Watcher started with sheet data integration and ts-motor WebSocket.');
  } catch (error) {
    console.error('Failed to start Pyth Watcher due to sheet data error or WebSocket connection error:', error);
    Sentry.captureException(error);
  }
}

startPythWatcher().catch((e) => {
  console.error("[pyth-signal-watcher] Fatal error during startup:", e);
  Sentry.captureException(e);
});

// Servidor HTTP para exponer métricas de Prometheus
const metricsPort = Number(process.env.METRICS_PORT || 9090); // Puerto para métricas
const metricsServer = http.createServer(async (req, res) => {
  if (req.url === "/metrics") {
    res.setHeader("Content-Type", register.contentType);
    res.end(await register.metrics());
  } else {
    res.writeHead(404).end("Not Found");
  }
});

metricsServer.listen(metricsPort, () => {
  console.log(`[pyth-signal-watcher] Prometheus metrics exposed on http://localhost:${metricsPort}/metrics`);
});

console.log('Pyth Signal Watcher service started. Initializing sheet data fetch...');

