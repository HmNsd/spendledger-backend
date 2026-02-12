import { Router } from 'express';
import { db } from '../config/database';
import { settlements } from '../db/schema/schema.js';

const router = Router();

// GET all settlements
router.get('/', async (_req, res) => {
  try {
    const allSettlements = await db.select().from(settlements);
    res.json(allSettlements);
  } catch (error) {
    console.error('GET /settlements error:', error);
    res.status(500).json({ error: 'Failed to fetch settlements' });
  }
});

// CREATE a settlement
router.post('/', async (req, res) => {
  const { fromUserId, toUserId, amount, groupId } = req.body;
  try {
    const [newSettlement] = await db.insert(settlements)
      .values({ fromUserId, toUserId, amount, groupId })
      .returning();

    res.status(201).json(newSettlement);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
