const { authenticate, authorize } = require('../middleware/auth');

async function videoRoutes(fastify, options) {
  // Public routes
  fastify.get('/', {}, require('../controllers/videoController').getAllVideos);
  fastify.get('/:id', {}, require('../controllers/videoController').getVideo);

  // Protected routes
  fastify.post(
    '/upload',
    { preHandler: [authenticate] },
    require('../controllers/videoController').uploadVideo
  );
  
  fastify.get(
    '/user',
    { preHandler: [authenticate] },
    require('../controllers/videoController').getUserVideos
  );

  fastify.delete(
    '/:id',
    { preHandler: [authenticate] },
    require('../controllers/videoController').deleteVideo
  );

  // Admin only routes
  fastify.delete(
    '/admin/:id',
    { preHandler: [authenticate, authorize('admin')] },
    require('../controllers/videoController').deleteVideo
  );
}

module.exports = videoRoutes;
