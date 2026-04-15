import { Router, Request, Response } from 'express';
import { adminGuard } from '../../middlewares/admin.middleware';
import {
  AdminMatchDaysService,
  MatchDayInUseError,
} from '../../services/admin/adminMatchDays.service';
import { parseNumericId } from '../../utils/parseNumericId';

const router = Router();
const service = new AdminMatchDaysService();

const BONUS_TYPES = ['yes_no', 'abcd'] as const;
type BonusType = (typeof BONUS_TYPES)[number];

interface BonusFields {
  bonus_question: string | null;
  bonus_question_help: string | null;
  bonus_question_type: BonusType | null;
  bonus_question_options: string[] | null;
  bonus_question_correct_answer: string | null;
}

function validateBonusFields(body: any): { ok: true; data: Partial<BonusFields> } | { ok: false; error: string } {
  const out: Partial<BonusFields> = {};

  if (body.bonus_question !== undefined) {
    if (body.bonus_question !== null && typeof body.bonus_question !== 'string') {
      return { ok: false, error: 'bonus_question must be a string or null' };
    }
    out.bonus_question = body.bonus_question;
  }
  if (body.bonus_question_help !== undefined) {
    if (body.bonus_question_help !== null && typeof body.bonus_question_help !== 'string') {
      return { ok: false, error: 'bonus_question_help must be a string or null' };
    }
    out.bonus_question_help = body.bonus_question_help;
  }
  if (body.bonus_question_type !== undefined) {
    if (body.bonus_question_type !== null && !BONUS_TYPES.includes(body.bonus_question_type)) {
      return { ok: false, error: `bonus_question_type must be one of: ${BONUS_TYPES.join(', ')} (or null)` };
    }
    out.bonus_question_type = body.bonus_question_type;
  }
  if (body.bonus_question_options !== undefined) {
    if (body.bonus_question_options !== null) {
      if (!Array.isArray(body.bonus_question_options) || !body.bonus_question_options.every((x: any) => typeof x === 'string')) {
        return { ok: false, error: 'bonus_question_options must be an array of strings or null' };
      }
    }
    out.bonus_question_options = body.bonus_question_options;
  }
  if (body.bonus_question_correct_answer !== undefined) {
    if (body.bonus_question_correct_answer !== null && typeof body.bonus_question_correct_answer !== 'string') {
      return { ok: false, error: 'bonus_question_correct_answer must be a string or null' };
    }
    out.bonus_question_correct_answer = body.bonus_question_correct_answer;
  }

  return { ok: true, data: out };
}

router.get('/', adminGuard, async (_req: Request, res: Response) => {
  try {
    res.json({ match_days: await service.list() });
  } catch (error) {
    console.error('Error listing match days:', error);
    res.status(500).json({ error: 'Failed to list match days' });
  }
});

router.post('/', adminGuard, async (req: Request, res: Response) => {
  const body = req.body ?? {};
  if (typeof body.name !== 'string' || body.name.trim().length === 0) {
    return res.status(400).json({ error: 'name is required' });
  }
  if (typeof body.date !== 'string' || body.date.trim().length === 0) {
    return res.status(400).json({ error: 'date is required (YYYY-MM-DD)' });
  }
  const bonus = validateBonusFields(body);
  if (!bonus.ok) return res.status(400).json({ error: bonus.error });

  try {
    const created = await service.create({
      name: body.name.trim(),
      date: body.date.trim(),
      bonus_question: bonus.data.bonus_question ?? null,
      bonus_question_help: bonus.data.bonus_question_help ?? null,
      bonus_question_type: bonus.data.bonus_question_type ?? null,
      bonus_question_options: bonus.data.bonus_question_options ?? null,
      bonus_question_correct_answer: bonus.data.bonus_question_correct_answer ?? null,
    });
    res.status(201).json(created);
  } catch (error) {
    console.error('Error creating match day:', error);
    res.status(500).json({ error: 'Failed to create match day' });
  }
});

router.put('/:id', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid match day id' });

  const body = req.body ?? {};
  const update: any = {};
  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim().length === 0) {
      return res.status(400).json({ error: 'name must be a non-empty string' });
    }
    update.name = body.name.trim();
  }
  if (body.date !== undefined) {
    if (typeof body.date !== 'string' || body.date.trim().length === 0) {
      return res.status(400).json({ error: 'date must be YYYY-MM-DD' });
    }
    update.date = body.date.trim();
  }
  const bonus = validateBonusFields(body);
  if (!bonus.ok) return res.status(400).json({ error: bonus.error });
  Object.assign(update, bonus.data);

  try {
    const updated = await service.update(id, update);
    if (!updated) return res.status(404).json({ error: 'Match day not found' });
    res.json(updated);
  } catch (error) {
    console.error('Error updating match day:', error);
    res.status(500).json({ error: 'Failed to update match day' });
  }
});

router.delete('/:id', adminGuard, async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid match day id' });

  try {
    const ok = await service.delete(id);
    if (!ok) return res.status(404).json({ error: 'Match day not found' });
    res.status(204).send();
  } catch (error) {
    if (error instanceof MatchDayInUseError) return res.status(409).json({ error: error.message });
    console.error('Error deleting match day:', error);
    res.status(500).json({ error: 'Failed to delete match day' });
  }
});

export const adminMatchDaysRouter = router;
