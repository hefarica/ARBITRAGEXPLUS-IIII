import { EventEmitter } from "eventemitter3";
import type { AnyMsgT } from "./types/messages.js";

export const bus = new EventEmitter<{
  "signal": (m: AnyMsgT) => void;
  "solver": (m: AnyMsgT) => void;
  "exec_result": (m: AnyMsgT) => void;
}>();

// Métricas de event loop lag
let lastCheck = Date.now();
let maxLag = 0;

setInterval(() => {
  const now = Date.now();
  const lag = now - lastCheck - 100; // esperábamos 100ms
  if (lag > maxLag) maxLag = lag;
  if (lag > 5) {
    console.warn(`[api-server] Event loop lag detected: ${lag}ms (max: ${maxLag}ms)`);
  }
  lastCheck = now;
}, 100);

export function getEventLoopLag() {
  return { current: Date.now() - lastCheck, max: maxLag };
}

