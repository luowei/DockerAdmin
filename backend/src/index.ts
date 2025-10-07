import app from './app';
import { env } from './config/env';
import { Server } from 'socket.io';
import http from 'http';
import logger from './utils/logger';
import prisma from './config/database';
import redis from './config/redis';

const server = http.createServer(app);

// WebSocket setup
const io = new Server(server, {
  cors: {
    origin: env.CORS_ORIGIN,
    credentials: true,
  },
});

// WebSocket connection handler
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('subscribe:logs', (containerId: string) => {
    socket.join(`logs:${containerId}`);
  });

  socket.on('subscribe:stats', (containerId: string) => {
    socket.join(`stats:${containerId}`);
  });

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

export { io };

// Graceful shutdown
const shutdown = async () => {
  logger.info('Shutting down gracefully...');

  server.close(() => {
    logger.info('HTTP server closed');
  });

  await prisma.$disconnect();
  await redis.quit();

  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start server
server.listen(env.PORT, () => {
  logger.info(`🚀 Server running on port ${env.PORT}`);
  logger.info(`📝 Environment: ${env.NODE_ENV}`);
  logger.info(`🔗 API: http://localhost:${env.PORT}/api/v1`);
});
