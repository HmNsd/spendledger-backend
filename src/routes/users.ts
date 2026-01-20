import { Router } from 'express';
import { db } from '../db/index.js';
import { users } from '../db/schema/app.js';
import { eq } from 'drizzle-orm';

const router = Router();

// GET all users
router.get('/', async (_req, res) => {
  const allUsers = await db.select().from(users);
  res.json(allUsers);
});

// GET user by ID
router.get('/:id', async (req, res) => {
  const user = await db.select().from(users).where(eq(users.id, req.params.id));
  if (!user[0]) return res.status(404).json({ error: 'User not found' });
  res.json(user[0]);
});

// CREATE user
router.post('/', async (req, res) => {
  const { name, email } = req.body;
  try {
    const [newUser] = await db.insert(users).values({ name, email }).returning();
    res.status(201).json(newUser);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
