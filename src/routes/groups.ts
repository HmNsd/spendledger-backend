import { Router } from 'express';
import { db } from '../db/index.js';
import { groups, groupMembers } from '../db/schema/app.js';
import { eq } from 'drizzle-orm';

const router = Router();

// GET all groups
router.get('/', async (_req, res) => {
  const allGroups = await db.select().from(groups);
  res.json(allGroups);
});

// CREATE a group
router.post('/', async (req, res) => {
  const { name, memberIds } = req.body; // memberIds: string[]
  try {
    const [newGroup] = await db.insert(groups).values({ name }).returning();

    if (!newGroup) {
      return res.status(500).json({ error: 'Failed to create group' });
    }

    if (memberIds && memberIds.length) {
      await db.insert(groupMembers).values(
        memberIds.map((userId: string) => ({ groupId: newGroup.id, userId }))
      );
    }

    res.status(201).json(newGroup);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
