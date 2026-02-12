import { Router } from 'express';
import { db } from '../config/database';
import { users } from '../db/schema/schema';
import { eq, ilike, asc, desc, or } from 'drizzle-orm';
import { hashPassword } from '../utils/hash';
import { validate } from '../middleware/validate.middleware';
import { createUserSchema, getUserSchema, getUsersQuerySchema } from '../validations/users.validation';
import { AppError } from '../middleware/error.middleware';
import { PAGINATION } from '../constants';

const router = Router();

router.get('/', validate(getUsersQuerySchema), async (req, res, next) => {
  try {
    const {
      search,
      limit = String(PAGINATION.DEFAULT_LIMIT),
      offset = String(PAGINATION.DEFAULT_OFFSET),
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const safeLimit = Math.min(Number(limit), PAGINATION.MAX_LIMIT);
    const safeOffset = Number(offset);

    const sortableColumns = {
      createdAt: users.createdAt,
      name: users.name,
      email: users.email,
    } as const;

    const sortColumn = sortableColumns[sortBy as keyof typeof sortableColumns] || users.createdAt;

    const query = db
      .select({
        id: users.id,
        username: users.username,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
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
    next(error);
  }
});

router.get('/:id', validate(getUserSchema), async (req, res, next) => {
  try {
    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!userId) {
      throw new AppError('User ID is required', 400);
    }

    const [user] = await db
      .select({
        id: users.id,
        username: users.username,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId));

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

router.post('/', validate(createUserSchema), async (req, res, next) => {
  try {
    const { name, email, password, username } = req.body;

    const hashedPassword = await hashPassword(password);

    const [newUser] = await db
      .insert(users)
      .values({ name, email, username, password: hashedPassword })
      .returning({
        id: users.id,
        username: users.username,
        name: users.name,
        email: users.email,
        createdAt: users.createdAt,
      });

    res.status(201).json(newUser);
  } catch (error) {
    next(error);
  }
});

export default router;
