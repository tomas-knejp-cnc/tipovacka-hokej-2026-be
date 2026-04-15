import { Router, Request, Response } from 'express';
import { TipMatchScoresService, MatchLockedError, UserNotFoundError } from '../services/tipMatchScores.service';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();
const service = new TipMatchScoresService();

function parseNumericId(raw: string): number | null {
  const n = Number.parseInt(raw, 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
}

/**
 * @swagger
 * /api/tip-match-scores:
 *   get:
 *     summary: Get all match tips for the authenticated user
 *     tags: [Tip Match Scores]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', authenticateToken, async (req: Request, res: Response) => {
  const email = req.user?.email;
  if (!email) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const tips = await service.getTipMatchScoresByUser(email);
    res.json(tips);
  } catch (error) {
    console.error('Error in get tip match scores route:', error);
    res.status(500).json({
      error: 'Failed to fetch tip match scores',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * @swagger
 * /api/tip-match-scores/{matchId}:
 *   put:
 *     summary: Create or update a match tip
 *     description: >
 *       Upserts the authenticated user's tip for the given match. Rejected
 *       with 400 if matches.starts_at has already passed.
 *     tags: [Tip Match Scores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: matchId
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
 *               tip_a:
 *                 type: integer
 *               tip_b:
 *                 type: integer
 *             required: [tip_a, tip_b]
 */
router.put('/:matchId', authenticateToken, async (req: Request, res: Response) => {
  const matchId = parseNumericId(req.params.matchId);
  if (matchId === null) return res.status(400).json({ error: 'Invalid match id' });

  const email = req.user?.email;
  if (!email) return res.status(401).json({ error: 'Unauthorized' });

  const { tip_a, tip_b } = req.body ?? {};
  if (!Number.isInteger(tip_a) || tip_a < 0 || !Number.isInteger(tip_b) || tip_b < 0) {
    return res.status(400).json({ error: 'tip_a and tip_b must be non-negative integers' });
  }

  try {
    const tip = await service.upsertTipForMatch(matchId, email, tip_a, tip_b);
    res.json(tip);
  } catch (error) {
    if (error instanceof MatchLockedError) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserNotFoundError) {
      return res.status(404).json({ error: error.message });
    }
    console.error('Error in create/update tip match score route:', error);
    res.status(500).json({
      error: 'Failed to create/update tip match score',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export const tipMatchScoresRouter = router;
