import Fastify from 'fastify'
import cors from '@fastify/cors'

const app = Fastify({ 
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true
      }
    }
  }
})

// CORS configuration
await app.register(cors, { 
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE']
})

// Health check endpoint
app.get('/health', async () => {
  return { 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'arbitragexplus-api'
  }
})

// Root endpoint
app.get('/', async () => {
  return { 
    name: 'arbitragexplus-api', 
    version: '1.0.0',
    status: 'running'
  }
})

// Start server
const start = async () => {
  try {
    const port = Number(process.env.PORT) || 3000
    const host = '0.0.0.0'

    await app.listen({ port, host })
    app.log.info(`🚀 ARBITRAGEXPLUS API running on http://${host}:${port}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
