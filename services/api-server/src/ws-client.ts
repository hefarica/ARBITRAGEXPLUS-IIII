import WebSocket from "ws";
import { AnyMsg } from "./types/messages.js";
import { bus } from "./event-bus.js";
import { env } from "./env.js";
import { unpack } from "msgpackr";

let ws: WebSocket | null = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_DELAY = 30000; // 30 segundos

function getReconnectDelay() {
  // Exponential backoff: 1s, 2s, 4s, 8s, ..., max 30s
  return Math.min(1000 * Math.pow(2, reconnectAttempts), MAX_RECONNECT_DELAY);
}

export function startMotorWs() {
  if (ws && (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN)) {
    console.log("[api-server] WS already connecting/connected");
    return;
  }

  console.log(`[api-server] Connecting to ts-motor at ${env.TS_MOTOR_WS_URL}...`);
  ws = new WebSocket(env.TS_MOTOR_WS_URL);

  ws.on("open", () => {
    console.log("[api-server] WS to ts-motor connected");
    reconnectAttempts = 0; // Reset reconnect counter on successful connection
  });

  ws.on("message", (raw) => {
    try {
      let parsed: any;
      
      // Si MSGPACK está habilitado, intentar decodificar
      if (env.ENABLE_MSGPACK && raw instanceof Buffer) {
        parsed = unpack(raw);
      } else {
        parsed = JSON.parse(raw.toString());
      }

      const msg = AnyMsg.parse(parsed);
      bus.emit(msg.type, msg);
    } catch (e) {
      console.error("[api-server] WS parse error:", e);
    }
  });

  ws.on("close", () => {
    const delay = getReconnectDelay();
    console.warn(`[api-server] WS closed. Reconnecting in ${delay}ms... (attempt ${reconnectAttempts + 1})`);
    reconnectAttempts++;
    setTimeout(startMotorWs, delay);
  });

  ws.on("error", (err) => {
    console.error("[api-server] WS error:", err.message);
  });
}

export function sendToMotor(message: any) {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    console.error("[api-server] Cannot send message: WS not connected");
    return false;
  }

  try {
    ws.send(JSON.stringify(message));
    return true;
  } catch (e) {
    console.error("[api-server] Error sending message to motor:", e);
    return false;
  }
}

