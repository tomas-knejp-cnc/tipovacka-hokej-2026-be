import { Router, Request, Response } from 'express';
import { MatchDaysService } from '../services/matchDays.service';
import { MatchDayByIdResponse } from '../types/routes/matchDayById';

const router = Router();
const matchDaysService = new MatchDaysService();

function parseNumericId(raw: string): number | null {
  const n = Number.parseInt(raw, 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
}

/**
 * @swagger
 * /api/match-days:
 *   get:
 *     summary: Get all match days with their matches
 *     tags: [Match Days]
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const matchDays = await matchDaysService.getMatchDaysWithMatches();
    res.json(matchDays);
  } catch (error) {
    console.error('Error in match days route:', error);
    res.status(500).json({
      error: 'Failed to fetch match days',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * @swagger
 * /api/match-days/{id}:
 *   get:
 *     summary: Get a match day by ID
 *     tags: [Match Days]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */
router.get('/:id', async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid match day id' });

  try {
    const matchDay = await matchDaysService.getMatchDayById(id);
    if (!matchDay) {
      return res.status(404).json({
        error: 'Match day not found',
        message: `No match day found with ID ${req.params.id}`,
      });
    }
    const response: MatchDayByIdResponse = { match_day: matchDay };
    res.json(response);
  } catch (error) {
    console.error('Error in match day by ID route:', error);
    res.status(500).json({
      error: 'Failed to fetch match day',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export const matchDaysRouter = router;
