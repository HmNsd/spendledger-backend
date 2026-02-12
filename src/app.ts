import express from 'express';
import usersRoutes from './routes/users';
import groupsRoutes from './routes/groups';
import expensesRoutes from './routes/expenses';
import settlementsRoutes from './routes/settlements';
import authRoutes from './auth/auth.routes';
import { authMiddleware } from './middleware/auth.middleware';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { corsConfig } from './config/cors';
import { apiLimiter, authLimiter } from './config/rateLimit';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import { logger } from './utils/logger';

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
app.use('/api/', apiLimiter);
app.use('/api/auth/signin', authLimiter);
app.use('/api/auth/signup', authLimiter);

// Request logging
const morganFormat = process.env['NODE_ENV'] === 'production' ? 'combined' : 'dev';
app.use(morgan(morganFormat, {
  stream: {
    write: (message: string) => logger.info(message.trim()),
  },
}));

app.use(express.json());
app.use(cookieParser());
app.use(cors(corsConfig));

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, usersRoutes);
app.use('/api/groups', authMiddleware, groupsRoutes);
app.use('/api/expenses', authMiddleware, expensesRoutes);
app.use('/api/settlements', authMiddleware, settlementsRoutes);

// Root
app.get('/', (_req, res) => {
  res.json({ message: 'SpendLedger API is running!' });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
