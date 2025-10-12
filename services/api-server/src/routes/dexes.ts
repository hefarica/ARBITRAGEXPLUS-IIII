import { FastifyInstance } from 'fastify';
import { DexSchema } from '../types';
import { getCache, setCache } from '../redis';
import { getDexes } from '../utils/db';

export async function dexRoutes(app: FastifyInstance) {
  app.get('/dexes', async (request, reply) => {
    const cachedDexes = await getCache<DexSchema[]>('dexes');
    if (cachedDexes) {
      return { dexes: cachedDexes };
    }

    try {
      const dexes = await getDexes();
      await setCache('dexes', dexes, 3600); // Cache por 1 hora
      return { dexes: dexes };
    } catch (error) {
      app.log.error('Error al obtener DEXes de la DB:', error);
      reply.code(500).send({ error: 'Failed to load DEXes from DB' });
    }
  });
}

