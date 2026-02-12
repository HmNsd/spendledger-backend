import express from 'express';
import usersRoutes from './routes/users';
import groupsRoutes from './routes/groups';
import expensesRoutes from './routes/expenses';
import settlementsRoutes from './routes/settlements';
import authRoutes from './auth/auth.routes';
import { authMiddleware } from './middleware/auth.middleware';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import { logger } from './utils/logger';

if (!process.env['FRONTEND_URL']) {
  throw new Error('FRONTEND_URL is not defined');
}

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Limit auth attempts
  message: 'Too many authentication attempts, please try again later',
});

app.use('/api/', limiter);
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

app.use(cors({
  origin: process.env['FRONTEND_URL'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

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
