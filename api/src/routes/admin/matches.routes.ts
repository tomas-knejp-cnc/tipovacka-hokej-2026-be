import { Router, Request, Response } from 'express';
import { adminGuard } from '../../middlewares/admin.middleware';
import { AdminMatchesService, MatchReferenceError } from '../../services/admin/adminMatches.service';
import { parseNumericId } from '../../utils/parseNumericId';

const router = Router();
const service = new AdminMatchesService();

const GROUP_CODES = ['a', 'b', 'playoff-quarter', 'playoff-semi', 'playoff-final'] as const;
type GroupCode = (typeof GROUP_CODES)[number];

function validatePositiveInt(value: unknown, name: string): { ok: true; n: number } | { ok: false; error: string } {
  if (typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value) && value > 0) {
    return { ok: true, n: value };
  }
  if (typeof value === 'string') {
    const n = Number.parseInt(value, 10);
    if (!Number.isNaN(n) && n > 0) return { ok: true, n };
  }
  return { ok: false, error: `${name} must be a positive integer` };
}

function validateIso(value: unknown, name: string): { ok: true; s: string } | { ok: false; error: string } {
  if (typeof value === 'string' && value.length > 0 && !Number.isNaN(Date.parse(value))) {
    return { ok: true, s: value };
  }
  return { ok: false, error: `${name} must be an ISO timestamp string` };
}

router.get('/', adminGuard, async (_req: Request, res: Response) => {
  try {
    res.json({ matches: await service.list() });
  } catch (error) {
    console.error('Error listing matches:', error);
    res.status(500).json({ error: 'Failed to list matches' });
  }
});

router.post('/', adminGuard, async (req: Request, res: Response) => {
  const body = req.body ?? {};

  const md = validatePositiveInt(body.match_day_id, 'match_day_id');
  if (!md.ok) return res.status(400).json({ error: md.error });

  const ta = validatePositiveInt(body.team_a_id, 'team_a_id');
  if (!ta.ok) return res.status(400).json({ error: ta.error });

  const tb = validatePositiveInt(body.team_b_id, 'team_b_id');
  if (!tb.ok) return res.status(400).json({ error: tb.error });

  if (ta.n === tb.n) return res.status(400).json({ error: 'team_a_id and team_b_id must be different' });

  const startsAt = validateIso(body.starts_at, 'starts_at');
  if (!startsAt.ok) return res.status(400).json({ error: startsAt.error });

  if (!GROUP_CODES.includes(body.group_code as GroupCode)) {
    return res.status(400).json({ error: `group_code must be one of: ${GROUP_CODES.join(', ')}` });
  }

  try {
    const created = await service.create({
      match_day_id: md.n,
      team_a_id: ta.n,
      team_b_id: tb.n,
      starts_at: startsAt.s,
      group_code: body.group_code as GroupCode,
    });
    res.status(201).json(created);
  } catch (error) {
    if (error instanceof MatchReferenceError) return res.status(400).json({ error: error.message });
    console.error('Error creating match:', error);
    res.status(500).json({ error: 'Failed to create match' });
  }
});

router.put('/:id', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid match id' });

  const body = req.body ?? {};
  const update: any = {};

  if (body.match_day_id !== undefined) {
    const v = validatePositiveInt(body.match_day_id, 'match_day_id');
    if (!v.ok) return res.status(400).json({ error: v.error });
    update.match_day_id = v.n;
  }
  if (body.team_a_id !== undefined) {
    const v = validatePositiveInt(body.team_a_id, 'team_a_id');
    if (!v.ok) return res.status(400).json({ error: v.error });
    update.team_a_id = v.n;
  }
  if (body.team_b_id !== undefined) {
    const v = validatePositiveInt(body.team_b_id, 'team_b_id');
    if (!v.ok) return res.status(400).json({ error: v.error });
    update.team_b_id = v.n;
  }
  if (body.starts_at !== undefined) {
    const v = validateIso(body.starts_at, 'starts_at');
    if (!v.ok) return res.status(400).json({ error: v.error });
    update.starts_at = v.s;
  }
  if (body.group_code !== undefined) {
    if (!GROUP_CODES.includes(body.group_code as GroupCode)) {
      return res.status(400).json({ error: `group_code must be one of: ${GROUP_CODES.join(', ')}` });
    }
    update.group_code = body.group_code as GroupCode;
  }

  try {
    const updated = await service.update(id, update);
    if (!updated) return res.status(404).json({ error: 'Match not found' });
    res.json(updated);
  } catch (error) {
    if (error instanceof MatchReferenceError) return res.status(400).json({ error: error.message });
    console.error('Error updating match:', error);
    res.status(500).json({ error: 'Failed to update match' });
  }
});

/**
 * Set (or overwrite) the regulation score. Separate from the general PUT so
 * the admin UI can wire a dedicated "enter result" form and so the body
 * shape is small and intention-revealing.
 */
router.put('/:id/result', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid match id' });

  const body = req.body ?? {};
  const a = body.regulation_score_a;
  const b = body.regulation_score_b;
  if (!Number.isInteger(a) || a < 0 || !Number.isInteger(b) || b < 0) {
    return res.status(400).json({ error: 'regulation_score_a and regulation_score_b must be non-negative integers' });
  }

  try {
    const updated = await service.setResult(id, a, b);
    if (!updated) return res.status(404).json({ error: 'Match not found' });
    res.json(updated);
  } catch (error) {
    console.error('Error setting match result:', error);
    res.status(500).json({ error: 'Failed to set match result' });
  }
});

router.delete('/:id', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid match id' });

  try {
    const ok = await service.delete(id);
    if (!ok) return res.status(404).json({ error: 'Match not found' });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting match:', error);
    res.status(500).json({ error: 'Failed to delete match' });
  }
});

export const adminMatchesRouter = router;
