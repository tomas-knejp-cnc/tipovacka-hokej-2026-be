import { Router, Request, Response } from 'express';
import { adminGuard } from '../../middlewares/admin.middleware';
import { AdminUsersService } from '../../services/admin/adminUsers.service';
import { parseNumericId } from '../../utils/parseNumericId';

const router = Router();
const service = new AdminUsersService();

const TAGS = ['vip', 'isport'] as const;

router.get('/', adminGuard, async (_req: Request, res: Response) => {
  try {
    res.json({ users: await service.list() });
  } catch (error) {
    console.error('Error listing users:', error);
    res.status(500).json({ error: 'Failed to list users' });
  }
});

router.put('/:id/tag', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid user id' });

  const tag = req.body?.tag;
  if (tag !== null && !TAGS.includes(tag)) {
    return res.status(400).json({ error: `tag must be one of: ${TAGS.join(', ')} (or null)` });
  }

  try {
    const ok = await service.setTag(id, tag);
    if (!ok) return res.status(404).json({ error: 'User not found' });
    res.status(204).send();
  } catch (error) {
    console.error('Error setting user tag:', error);
    res.status(500).json({ error: 'Failed to set user tag' });
  }
});

router.put('/:id/ban', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid user id' });

  try {
    const ok = await service.ban(id);
    if (!ok) return res.status(404).json({ error: 'User not found' });
    res.status(204).send();
  } catch (error) {
    console.error('Error banning user:', error);
    res.status(500).json({ error: 'Failed to ban user' });
  }
});

router.put('/:id/unban', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid user id' });

  try {
    const ok = await service.unban(id);
    if (!ok) return res.status(404).json({ error: 'User not found' });
    res.status(204).send();
  } catch (error) {
    console.error('Error unbanning user:', error);
    res.status(500).json({ error: 'Failed to unban user' });
  }
});

export const adminUsersRouter = router;
