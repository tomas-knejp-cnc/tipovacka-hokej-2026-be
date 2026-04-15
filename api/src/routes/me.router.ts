import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middlewares/auth.middleware';
import { getUserByEmail } from '../queries/user/getUserByEmail';
import { UsersService } from '../services/users.service';
import {
  TournamentWinnerService,
  TournamentWinnerLockedError,
  TournamentWinnerTeamNotFoundError,
  UserNotFoundError,
} from '../services/tournamentWinner.service';

const router = Router();
const usersService = new UsersService();
const tournamentWinnerService = new TournamentWinnerService();

/**
 * @swagger
 * /api/me:
 *   get:
 *     summary: Get the authenticated user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized' });

    const user = await getUserByEmail(email);
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json(user);
  } catch (error) {
    console.error('Error in /api/me:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/me/minileagues:
 *   get:
 *     summary: Get all minileagues where the authenticated user is a participant
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.get('/minileagues', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized - No email in token' });
    const minileagues = await usersService.getMinileagues(email);
    res.json(minileagues);
  } catch (error) {
    console.error('Error getting minileagues:', error);
    res.status(500).json({ error: 'Failed to get minileagues' });
  }
});

/**
 * @swagger
 * /api/me/tournament-winner:
 *   get:
 *     summary: Get the authenticated user's tournament-winner pick
 *     tags: [Tournament Winner]
 *     security:
 *       - bearerAuth: []
 */
router.get('/tournament-winner', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized' });

    const pick = await tournamentWinnerService.getForUser(email);
    if (!pick) return res.status(404).json({ error: 'User not found' });

    res.json(pick);
  } catch (error) {
    console.error('Error getting tournament-winner pick:', error);
    res.status(500).json({ error: 'Failed to get tournament-winner pick' });
  }
});

/**
 * @swagger
 * /api/me/tournament-winner:
 *   put:
 *     summary: Set the authenticated user's tournament-winner pick
 *     description: >
 *       Lockout-aware: rejected with 400 after tournament_settings.tournament_winner_lockout_at.
 *     tags: [Tournament Winner]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               team_id:
 *                 type: integer
 *             required:
 *               - team_id
 */
router.put('/tournament-winner', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized' });

    const rawTeamId = req.body?.team_id;
    const teamId = Number.parseInt(String(rawTeamId), 10);
    if (!Number.isFinite(teamId) || teamId <= 0) {
      return res.status(400).json({ error: 'team_id is required and must be a positive integer' });
    }

    await tournamentWinnerService.setForUser(email, teamId);
    const updated = await tournamentWinnerService.getForUser(email);
    res.json(updated);
  } catch (error) {
    if (error instanceof TournamentWinnerLockedError) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof TournamentWinnerTeamNotFoundError) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserNotFoundError) {
      return res.status(404).json({ error: error.message });
    }
    console.error('Error setting tournament-winner pick:', error);
    res.status(500).json({ error: 'Failed to set tournament-winner pick' });
  }
});

export const meRouter = router;
