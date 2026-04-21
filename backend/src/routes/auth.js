const { authenticate } = require('../middleware/auth');

async function authRoutes(fastify, options) {
  fastify.post('/register', {}, require('../controllers/authController').register);
  fastify.post('/login', {}, require('../controllers/authController').login);
  fastify.get('/me', { preHandler: [authenticate] }, require('../controllers/authController').getCurrentUser);
}

module.exports = authRoutes;
