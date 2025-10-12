import { FastifyRequest, FastifyReply } from 'fastify';

// En un entorno real, las API keys se almacenarían de forma segura (ej. en una DB o Secret Manager)
// y se validarían contra esa fuente.
const VALID_API_KEYS = new Set(['your-api-key-1', 'your-api-key-2']); // Placeholder

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  const apiKey = request.headers['x-api-key'];

  if (!apiKey || typeof apiKey !== 'string' || !VALID_API_KEYS.has(apiKey)) {
    reply.code(401).send({ error: 'Unauthorized: Invalid or missing API Key' });
    throw new Error('Unauthorized'); // Detener el procesamiento de la solicitud
  }
}

