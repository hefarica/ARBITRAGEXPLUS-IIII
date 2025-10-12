import { FastifyInstance } from 'fastify';
import { collectDefaultMetrics, register } from 'prom-client';
import { withAuth } from '../security/auth';

export async function adminRoutes(app: FastifyInstance) {
  // Iniciar la recolección de métricas por defecto
  collectDefaultMetrics();

  app.get('/admin/metrics', { preHandler: withAuth }, async (request, reply) => {
    try {
      reply.header('Content-Type', register.contentType);
      return reply.send(await register.metrics());
    } catch (error) {
      app.log.error('Error al obtener métricas:', error);
      reply.code(500).send({ error: 'Failed to get metrics' });
    }
  });

  app.get('/admin/logs', { preHandler: withAuth }, async (request, reply) => {
    // Implementación de streaming de logs recientes
    // Esto es un placeholder, una implementación real requeriría acceso a un sistema de logs (ej. ELK, Grafana Loki)
    reply.header('Content-Type', 'text/plain');
    return reply.send('Streaming de logs no implementado aún. Placeholder.');
  });
}

