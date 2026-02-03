import { Router } from 'express';
import { db } from '../db/index';
import { users } from '../db/schema/schema';
import { eq, ilike, asc, desc, or } from 'drizzle-orm';
import { hashPassword } from '../utils/hash';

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

router.post('/', async (req, res) => {
  try {
    const { name, email, password, username } = req.body;

    if (!name || !email || !password || !username) {
      return res.status(400).json({ error: 'Name, email, username, and password are required' });
    }

    const hashedPassword = await hashPassword(password);

    const [newUser] = await db
      .insert(users)
      .values({ name, email, username, password: hashedPassword })
      .returning();

    res.status(201).json(newUser);
  } catch (error) {
    console.error('POST /users error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

export default router;
