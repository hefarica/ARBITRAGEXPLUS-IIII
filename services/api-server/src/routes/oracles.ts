import { FastifyInstance } from 'fastify';
import { z } from 'zod';

// Esquema para un precio de oráculo
const OraclePriceSchema = z.object({
  symbol: z.string(),
  price: z.number(),
  timestamp: z.number(),
  source: z.string(),
});

export async function oracleRoutes(app: FastifyInstance) {
  app.get('/oracles/prices', async (request, reply) => {
    // Aquí se obtendrían los últimos precios de oráculos (Pyth/Hermes) de la DB o de un servicio externo
    // Por ahora, se devuelve un mock de datos
    const prices = [
      {
        symbol: 'ETH/USD',
        price: 3500.50,
        timestamp: Date.now(),
        source: 'Pyth',
      },
      {
        symbol: 'BTC/USD',
        price: 70000.00,
        timestamp: Date.now(),
        source: 'Pyth',
      },
    ];
    return { prices: z.array(OraclePriceSchema).parse(prices) };
  });
}

