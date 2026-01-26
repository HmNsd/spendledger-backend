import { Router } from 'express';
import { db } from '../db/index.js';
import { users } from '../db/schema/schema.js';
import { eq, ilike, asc, desc, or } from 'drizzle-orm';

const router = Router();

/**
 * GET /api/users
 * Query params:
 *  - search: string (name or email)
 *  - limit: number (default 20, max 100)
 *  - offset: number (default 0)
 *  - sortBy: 'createdAt' | 'name' | 'email'
 *  - order: 'asc' | 'desc'
 */
router.get('/', async (req, res) => {
  try {
    const {
      search,
      limit = '20',
      offset = '0',
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const safeLimit = Math.min(Number(limit), 100);
    const safeOffset = Number(offset);

    // Whitelist sortable columns
    const sortableColumns = {
      createdAt: users.createdAt,
      name: users.name,
      email: users.email,
    } as const;

    const sortColumn = sortableColumns[sortBy as keyof typeof sortableColumns] || users.createdAt;

    const query = db
      .select()
      .from(users)
      .where(
        search
          ? or(
              ilike(users.name, `%${search}%`),
              ilike(users.email, `%${search}%`)
            )
          : undefined
      )
      .orderBy(order === 'asc' ? asc(sortColumn) : desc(sortColumn))
      .limit(safeLimit)
      .offset(safeOffset);

    const result = await query;
    res.json(result);
  } catch (error) {
    console.error('GET /users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, req.params.id));

    if (!user[0]) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user[0]);
  } catch (error) {
    console.error('GET /users/:id error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

export default router;
