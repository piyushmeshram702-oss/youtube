require('dotenv').config();
const configureApp = require('./config/app');

async function startServer() {
  // Configure Fastify app (SQLite initializes automatically)
  const fastify = await configureApp();

  const PORT = process.env.PORT || 3000;

  try {
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api`);
    console.log(`💾 Database: SQLite (streamsphere.db)`);
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
}

startServer();
