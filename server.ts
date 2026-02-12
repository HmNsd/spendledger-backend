import 'dotenv/config';
import app from './src/app';
import { logger } from './src/utils/logger';

const PORT = process.env['PORT'] || 3000;

const server = app.listen(PORT, () => {
  logger.info(`✅ Server started on http://localhost:${PORT}`);
  logger.info(`📝 Environment: ${process.env['NODE_ENV'] || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});
