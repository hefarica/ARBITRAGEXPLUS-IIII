import { WebSocketServer } from "ws";

type Message =
  | { type: "signal"; routeId: string; gainPct: number; riskSigma: number; sharpe: number; dGdL: number }
  | { type: "solver"; results: Array<{ routeId: string; binvar: number; priority: number }> };

export function createBus(port: number, onMsg: (msg: Message) => void) {
  const wss = new WebSocketServer({ port });
  wss.on("connection", (ws) => {
    ws.on("message", (raw) => {
      try { onMsg(JSON.parse(raw.toString()) as Message); } catch {}
    });
  });
  return wss;
}
