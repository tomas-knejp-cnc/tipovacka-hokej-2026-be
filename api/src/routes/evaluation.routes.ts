/**
 * Admin evaluation routes. All endpoints are guarded by `adminGuard`, which
 * requires a Porta JWT whose email is in ADMIN_EMAILS. The old fixed-password
 * `evaluationGuard` has been removed.
 *
 * Endpoints:
 *   POST /api/evaluation/match/:id              — evaluate tips for one match
 *   POST /api/evaluation/bonus/:id              — evaluate bonus tips for one match day
 *   POST /api/evaluation/tournament-winner      — evaluate tournament-winner tips for all users
 *   POST /api/evaluation/users                  — recompute users.total_points for everyone
 */

import { Router, Request, Response } from 'express';
import { EvaluationService } from '../services/evaluation.service';
import { adminGuard } from '../middlewares/admin.middleware';

const router = Router();
const evaluationService = new EvaluationService();

function parseNumericId(raw: string): number | null {
  const n = Number.parseInt(raw, 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
}

/**
 * @swagger
 * /api/evaluation/match/{id}:
 *   post:
 *     summary: Evaluate all tips for a specific match
 *     description: >
 *       Awards points to every user who tipped this match using the 2026 rules
 *       (exact regulation score = 10, correct winner = clamp(10-L1, 1, 9),
 *       wrong winner = 0). Requires the match's regulation_score to be set.
 *     tags: [Evaluation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Evaluation complete
 *       400:
 *         description: Invalid match id
 *       404:
 *         description: Match not found or has no regulation score
 */
router.post('/match/:id', adminGuard, async (req: Request, res: Response) => {
  const matchId = parseNumericId(req.params.id);
  if (matchId === null) return res.status(400).json({ error: 'Invalid match id' });
  try {
    const result = await evaluationService.evaluateMatchTips(matchId);
    res.json(result);
  } catch (error) {
    console.error('Error in match evaluation route:', error);
    const status = error instanceof Error && error.message.includes('not found') ? 404 : 500;
    res.status(status).json({
      error: 'Failed to evaluate match tips',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * @swagger
 * /api/evaluation/bonus/{id}:
 *   post:
 *     summary: Evaluate all bonus tips for a specific match day
 *     description: Awards 1 point to users whose bonus answer matches; 0 otherwise.
 *     tags: [Evaluation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Evaluation complete
 *       400:
 *         description: Invalid match day id OR correct answer not set
 *       404:
 *         description: Match day not found
 */
router.post('/bonus/:id', adminGuard, async (req: Request, res: Response) => {
  const matchDayId = parseNumericId(req.params.id);
  if (matchDayId === null) return res.status(400).json({ error: 'Invalid match day id' });
  try {
    const result = await evaluationService.evaluateBonusTips(matchDayId);
    res.json(result);
  } catch (error) {
    console.error('Error in bonus evaluation route:', error);
    const msg = error instanceof Error ? error.message : 'Unknown error';
    const status = msg.includes('not found') ? 404 : msg.includes('no bonus correct answer') ? 400 : 500;
    res.status(status).json({ error: 'Failed to evaluate bonus tips', message: msg });
  }
});

/**
 * @swagger
 * /api/evaluation/tournament-winner:
 *   post:
 *     summary: Evaluate the tournament-winner tip for every user
 *     description: >
 *       Reads the correct winning team from tournament_settings and awards
 *       20 points to users whose pick matches, 0 otherwise. Requires an
 *       admin to have set tournament_settings.tournament_winner_team_id first.
 *     tags: [Evaluation]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Evaluation complete
 *       400:
 *         description: Tournament winner not set
 */
router.post('/tournament-winner', adminGuard, async (_req: Request, res: Response) => {
  try {
    const result = await evaluationService.evaluateTournamentWinner();
    res.json(result);
  } catch (error) {
    console.error('Error in tournament-winner evaluation route:', error);
    const msg = error instanceof Error ? error.message : 'Unknown error';
    const status = msg.includes('not set') ? 400 : 500;
    res.status(status).json({ error: 'Failed to evaluate tournament winner', message: msg });
  }
});

/**
 * @swagger
 * /api/evaluation/users:
 *   post:
 *     summary: Recompute users.total_points for every user
 *     description: >
 *       Sums each user's evaluated match-tip points + bonus-tip points +
 *       tournament-winner points and persists the total. Call after any
 *       evaluation endpoint to refresh the leaderboard.
 *     tags: [Evaluation]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recompute complete
 */
router.post('/users', adminGuard, async (_req: Request, res: Response) => {
  try {
    const result = await evaluationService.evaluateAllUsersPoints();
    res.json(result);
  } catch (error) {
    console.error('Error in user points evaluation route:', error);
    res.status(500).json({
      error: "Failed to evaluate users' points",
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export const evaluationRoutes = router;
