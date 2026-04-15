import { Router, Request, Response } from 'express';
import { adminGuard } from '../../middlewares/admin.middleware';
import { AdminTeamsService, TeamConflictError, TeamInUseError } from '../../services/admin/adminTeams.service';
import { parseNumericId } from '../../utils/parseNumericId';

const router = Router();
const service = new AdminTeamsService();

const GROUP_CODES = ['a', 'b'] as const;
type GroupCode = (typeof GROUP_CODES)[number];

function validateTeamBody(body: any, partial = false): { ok: true; data: any } | { ok: false; error: string } {
  const out: any = {};
  if (body?.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim().length === 0) {
      return { ok: false, error: 'name must be a non-empty string' };
    }
    out.name = body.name.trim();
  } else if (!partial) {
    return { ok: false, error: 'name is required' };
  }

  if (body?.flag_code !== undefined) {
    if (typeof body.flag_code !== 'string' || body.flag_code.trim().length === 0) {
      return { ok: false, error: 'flag_code must be a non-empty string' };
    }
    out.flag_code = body.flag_code.trim().toLowerCase();
  } else if (!partial) {
    return { ok: false, error: 'flag_code is required' };
  }

  if (body?.group_code !== undefined) {
    if (!GROUP_CODES.includes(body.group_code as GroupCode)) {
      return { ok: false, error: `group_code must be one of: ${GROUP_CODES.join(', ')}` };
    }
    out.group_code = body.group_code as GroupCode;
  } else if (!partial) {
    return { ok: false, error: 'group_code is required' };
  }

  return { ok: true, data: out };
}

router.get('/', adminGuard, async (_req: Request, res: Response) => {
  try {
    res.json({ teams: await service.list() });
  } catch (error) {
    console.error('Error listing teams:', error);
    res.status(500).json({ error: 'Failed to list teams' });
  }
});

router.post('/', adminGuard, async (req: Request, res: Response) => {
  const validation = validateTeamBody(req.body, false);
  if (!validation.ok) return res.status(400).json({ error: validation.error });
  try {
    const team = await service.create(validation.data);
    res.status(201).json(team);
  } catch (error) {
    if (error instanceof TeamConflictError) return res.status(409).json({ error: error.message });
    console.error('Error creating team:', error);
    res.status(500).json({ error: 'Failed to create team' });
  }
});

router.put('/:id', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid team id' });

  const validation = validateTeamBody(req.body, true);
  if (!validation.ok) return res.status(400).json({ error: validation.error });

  try {
    const team = await service.update(id, validation.data);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json(team);
  } catch (error) {
    if (error instanceof TeamConflictError) return res.status(409).json({ error: error.message });
    console.error('Error updating team:', error);
    res.status(500).json({ error: 'Failed to update team' });
  }
});

router.delete('/:id', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid team id' });

  try {
    const ok = await service.delete(id);
    if (!ok) return res.status(404).json({ error: 'Team not found' });
    res.status(204).send();
  } catch (error) {
    if (error instanceof TeamInUseError) return res.status(409).json({ error: error.message });
    console.error('Error deleting team:', error);
    res.status(500).json({ error: 'Failed to delete team' });
  }
});

export const adminTeamsRouter = router;
