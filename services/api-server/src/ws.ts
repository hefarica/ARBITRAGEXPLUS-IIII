import { FastifyInstance } from 'fastify';
import { WebSocketServer, WebSocket } from 'ws';

interface CustomWebSocket extends WebSocket {
  isAlive: boolean;
}

const wss = new WebSocketServer({ noServer: true });

wss.on('connection', (ws: CustomWebSocket) => {
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', (message: string) => {
    console.log(`Received message from client: ${message}`);
    // Aquí se manejaría la lógica de control/admin
    ws.send(`Echo: ${message}`);
  });

  ws.on('close', () => {
    console.log('WebSocket client disconnected');
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

// Heartbeat para detectar clientes desconectados
const interval = setInterval(() => {
  wss.clients.forEach((ws: WebSocket) => {
    const customWs = ws as CustomWebSocket;
    if (!customWs.isAlive) return customWs.terminate();

    customWs.isAlive = false;
    customWs.ping();
  });
}, 30000);

wss.on('close', () => {
  clearInterval(interval);
});

export async function wsRoutes(app: FastifyInstance) {
  app.get('/ws', { websocket: true }, (connection, req) => {
    wss.handleUpgrade(req.raw, req.socket, Buffer.alloc(0), (ws) => {
      wss.emit('connection', ws, req);
    });
  });
}


