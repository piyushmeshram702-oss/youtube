const fastify = require('fastify')({ logger: true });
const cors = require('@fastify/cors');
const fastifyStatic = require('@fastify/static');
const fastifyMultipart = require('@fastify/multipart');
const path = require('path');

async function configureApp() {
  // Register multipart for file uploads
  await fastify.register(fastifyMultipart, {
    attachFieldsToBody: true,
    limits: {
      fileSize: parseInt(process.env.MAX_FILE_SIZE) || 100 * 1024 * 1024 // 100MB
    }
  });

  // CORS for frontend communication
  await fastify.register(cors, {
    origin: ['http://localhost:8000', 'http://127.0.0.1:8000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: 86400 // 24 hours
  });

  // Serve uploaded videos statically
  await fastify.register(fastifyStatic, {
    root: path.join(__dirname, '../../uploads'),
    prefix: '/uploads/'
  });

  // Register routes
  await fastify.register(require('../routes/auth'), { prefix: '/api/auth' });
  await fastify.register(require('../routes/videos'), { prefix: '/api/videos' });

  // Health check
  fastify.get('/api/health', async () => {
    return { status: 'ok', message: 'StreamSphere API is running' };
  });

  return fastify;
}

module.exports = configureApp;
