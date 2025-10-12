import { FastifyInstance } from 'fastify';
import { getRoutes, getPools, getDexes, getAlerts } from '../utils/db';
import { withAuth } from '../security/auth';

export async function exportRoutes(app: FastifyInstance) {
  app.get('/export/json', { preHandler: withAuth }, async (request, reply) => {
    try {
      const routes = await getRoutes();
      const pools = await getPools();
      const dexes = await getDexes();
      const alerts = await getAlerts();

      const exportData = {
        timestamp: new Date().toISOString(),
        routes,
        pools,
        dexes,
        alerts,
        // Otros datos que se necesiten exportar
      };

      reply.header('Content-Disposition', 'attachment; filename="axp_export.json"');
      reply.header('Content-Type', 'application/json');
      return exportData;
    } catch (error) {
      app.log.error('Error al exportar datos:', error);
      reply.code(500).send({ error: 'Failed to export data' });
    }
  });
}

