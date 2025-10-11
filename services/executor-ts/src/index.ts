import 'dotenv/config';
import { ethers } from 'ethers';
import WebSocket from 'ws';
import { EXECUTOR_ABI } from './abi.js';
import { makeProvider } from './providers.js';
import * as Sentry from "@sentry/node";
import http from "http"; // Importar módulo http para el servidor de métricas
import { register, execCommandsReceived, transactionsSent, transactionExecutionErrors, transactionExecutionDuration } from "./metrics.js";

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
  console.log("[executor-ts] Sentry initialized.");
} else {
  console.warn("[executor-ts] Sentry DSN not provided. Sentry will not be initialized.");
}

const metricsPort = Number(process.env.METRICS_PORT || 9092); // Puerto para métricas

const provider = makeProvider();
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY!, provider);
const exec = new ethers.Contract(process.env.EXECUTOR_ADDRESS!, EXECUTOR_ABI, wallet);

async function onExecute(executionData: any) {
  console.log('Received execution command:', executionData);
  execCommandsReceived.inc(); // Incrementar métrica de comandos recibidos

  const updates: string[] = executionData.updates || [];
  const fee = BigInt(executionData.fee || 0);
  const adapter = executionData.adapter || 0;
  const callData = executionData.callData || '0x';

  const transactionStartTime = process.hrtime.bigint();
  try {
    const tx = await exec.execute(updates, fee, adapter, callData, { value: fee });
    console.log('Transaction sent:', tx.hash);
    transactionsSent.inc(); // Incrementar métrica de transacciones enviadas
  } catch (error) {
    console.error('Error executing transaction:', error);
    Sentry.captureException(error);
    transactionExecutionErrors.inc(); // Incrementar métrica de errores de ejecución
  } finally {
    const duration = Number(process.hrtime.bigint() - transactionStartTime) / 1_000_000_000; // segundos
    transactionExecutionDuration.observe(duration);
  }
}

const tsMotorWsUrl = process.env.TS_MOTOR_WS_URL || 'ws://localhost:7071';
const ws = new WebSocket(tsMotorWsUrl);

ws.on('open', () => {
  console.log(`Connected to ts-motor at ${tsMotorWsUrl}`);
});

ws.on('message', (raw) => {
  try {
    const m = JSON.parse(String(raw));
    if (m.type === 'execute') {
      onExecute(m.data);
    }
  } catch (error) {
    console.error('Error parsing message from ts-motor:', error);
    Sentry.captureException(error);
  }
});

ws.on('error', (error) => {
  console.error('ts-motor WebSocket error:', error);
  Sentry.captureException(error);
});

ws.on('close', () => {
  console.log(`Disconnected from ts-motor at ${tsMotorWsUrl}`);
  // Implementar lógica de reconexión si es necesario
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
  console.log(`[executor-ts] Prometheus metrics exposed on http://localhost:${metricsPort}/metrics`);
});

console.log('Executor service started, waiting for commands from ts-motor...');

