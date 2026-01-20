import express from 'express';
import usersRoutes from './routes/users.js';
import groupsRoutes from './routes/groups.js';
import expensesRoutes from './routes/expenses.js';
import settlementsRoutes from './routes/settlements.js';
import cors from 'cors';

const app = express();
const PORT = process.env['PORT'] || 3000;

app.use(express.json());

app.use(cors({
  origin: process.env['FRONTEND_URL'] || 'http://localhost:5000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

// Routes
app.use('/api/users', usersRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/settlements', settlementsRoutes);

// Root
app.get('/', (_req, res) => {
  res.json({ message: 'SpendLedger API is running!' });
});



// Start server
app.listen(PORT, () => {
  console.log(`✅ Server started on http://localhost:${PORT}`);
});

export default app;