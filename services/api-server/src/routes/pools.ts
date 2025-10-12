import { FastifyInstance } from 'fastify';
import { PoolSchema } from '../types';
import { getCache, setCache } from '../redis';
import { getPools } from '../utils/db';

export async function poolRoutes(app: FastifyInstance) {
  app.get('/pools', async (request, reply) => {
    const cachedPools = await getCache<PoolSchema[]>('pools');
    if (cachedPools) {
      return { pools: cachedPools };
    }

    try {
      const pools = await getPools();
      await setCache('pools', pools, 300); // Cache por 5 minutos
      return { pools: pools };
    } catch (error) {
      app.log.error('Error al obtener pools de la DB:', error);
      reply.code(500).send({ error: 'Failed to load pools from DB' });
    }
  });
}

