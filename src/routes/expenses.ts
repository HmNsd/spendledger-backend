import { Router } from 'express';
import { db } from '../config/database';
import { expenses, expenseSplits } from '../db/schema/schema.js';
import { eq } from 'drizzle-orm';

const router = Router();

// GET all expenses
router.get('/', async (_req, res) => {
  try {
    const allExpenses = await db.select().from(expenses);
    res.json(allExpenses);
  } catch (error) {
    console.error('GET /expenses error:', error);
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

// CREATE an expense with splits
router.post('/', async (req, res) => {
  const { groupId, description, amount, paidBy, splits } = req.body;
  // splits: { userId: string, amount: number }[]
  try {
    const [newExpense] = await db.insert(expenses)
      .values({ groupId, description, amount, paidBy })
      .returning();

      if (!newExpense) {
      return res.status(500).json({ error: 'Failed to create expense' });
    }

    if (splits && splits.length) {
      await db.insert(expenseSplits).values(
        splits.map((s: any) => ({ expenseId: newExpense.id, userId: s.userId, amount: s.amount }))
      );
    }

    res.status(201).json(newExpense);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
