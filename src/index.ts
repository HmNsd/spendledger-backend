import express from 'express';
import usersRoutes from './routes/users.js';
import groupsRoutes from './routes/groups.js';
import expensesRoutes from './routes/expenses.js';
import settlementsRoutes from './routes/settlements.js';
import authRoutes from './auth/auth.routes.js';
import { authMiddleware } from './middleware/auth.middleware.js';
import cors from 'cors';
import cookieParser from "cookie-parser";


const app = express();
const PORT = process.env['PORT'] || 3000;

if (!process.env['DATABASE_URL']) {
  throw new Error('DATABASE_URL is not defined');
}
if (!process.env['FRONTEND_URL']) {
  throw new Error('FRONTEND_URL is not defined');
}

app.use(express.json());

app.use(cookieParser());

app.use(cors({
  origin: process.env['FRONTEND_URL'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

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



// Start server
app.listen(PORT, () => {
  console.log(`✅ Server started on http://localhost:${PORT}`);
});

export default app;