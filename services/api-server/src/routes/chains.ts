import { FastifyInstance } from 'fastify';
import { z } from 'zod';

// Definir un esquema Zod para la respuesta de cadenas
const ChainSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.string(),
  rpc_url: z.string().url(),
  explorer_url: z.string().url().optional(),
});

export async function chainRoutes(app: FastifyInstance) {
  app.get('/chains', async (request, reply) => {
    // Aquí se obtendrían las cadenas activas y su estado de la DB o de un servicio de configuración
    // Por ahora, se devuelve un mock de datos
    const chains = [
      {
        id: 'ethereum',
        name: 'Ethereum Mainnet',
        status: 'active',
        rpc_url: 'https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID',
        explorer_url: 'https://etherscan.io',
      },
      {
        id: 'arbitrum',
        name: 'Arbitrum One',
        status: 'active',
        rpc_url: 'https://arb-mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID',
        explorer_url: 'https://arbiscan.io',
      },
      {
        id: 'base',
        name: 'Base Mainnet',
        status: 'active',
        rpc_url: 'https://base-mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID',
        explorer_url: 'https://basescan.org',
      },
    ];
    return { chains: z.array(ChainSchema).parse(chains) };
  });
}

