import { Router, Request, Response } from 'express';
import {
  TipBonusService,
  BonusLockedError,
  UserNotFoundError,
  MatchDayNotFoundError,
} from '../services/tipBonus.service';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();
const tipBonusService = new TipBonusService();

function parseNumericId(raw: string): number | null {
  const n = Number.parseInt(raw, 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
}

/**
 * @swagger
 * /api/tip-bonus/{matchDayId}:
 *   get:
 *     summary: Get the authenticated user's bonus tip for a match day
 *     tags: [Tip Bonus]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: matchDayId
 *         required: true
 *         schema:
 *           type: integer
 */
router.get('/:matchDayId', authenticateToken, async (req: Request, res: Response) => {
  const email = req.user?.email;
  if (!email) return res.status(401).json({ message: 'Unauthorized' });

  const matchDayId = parseNumericId(req.params.matchDayId);
  if (matchDayId === null) return res.status(400).json({ message: 'Invalid match day id' });

  try {
    const tipBonus = await tipBonusService.getTipBonusByUser(email, matchDayId);
    if (!tipBonus) return res.status(404).json({ message: 'Match day not found' });
    res.json(tipBonus);
  } catch (error) {
    console.error('Error fetching tip bonus:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/tip-bonus/{matchDayId}:
 *   put:
 *     summary: Create or update the authenticated user's bonus tip for a match day
 *     description: Lockout-aware — rejected once the earliest match of the day has started.
 *     tags: [Tip Bonus]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: matchDayId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               answer:
 *                 type: string
 *             required: [answer]
 */
router.put('/:matchDayId', authenticateToken, async (req: Request, res: Response) => {
  const email = req.user?.email;
  if (!email) return res.status(401).json({ message: 'Unauthorized' });

  const matchDayId = parseNumericId(req.params.matchDayId);
  if (matchDayId === null) return res.status(400).json({ message: 'Invalid match day id' });

  const answer = req.body?.answer;
  if (typeof answer !== 'string' || answer.length === 0) {
    return res.status(400).json({ message: 'answer is required and must be a non-empty string' });
  }

  try {
    const tipBonus = await tipBonusService.saveTipBonus(email, matchDayId, answer);
    res.json(tipBonus);
  } catch (error) {
    if (error instanceof BonusLockedError) return res.status(400).json({ message: error.message });
    if (error instanceof MatchDayNotFoundError) return res.status(404).json({ message: error.message });
    if (error instanceof UserNotFoundError) return res.status(404).json({ message: error.message });
    console.error('Error saving tip bonus:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export const tipBonusRouter = router;
