import { Router, Request, Response } from 'express';
import {
  UsersService,
  UserAlreadyExistsError,
  TeamNotFoundError,
  UsernameTakenError,
  TournamentWinnerLockedAtSignupError,
} from '../services/users.service';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();
const usersService = new UsersService();

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a new user
 *     description: >
 *       Creates a new user with the given username. Tournament-winner pick
 *       is optional; if provided after lockout the request is rejected.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               tournament_winner_team_id:
 *                 type: integer
 *                 nullable: true
 *             required: [username]
 */
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  const email = req.user?.email;
  if (!email) return res.status(401).json({ error: 'Unauthorized' });

  const { username, tournament_winner_team_id } = req.body ?? {};
  if (typeof username !== 'string' || username.trim().length === 0) {
    return res.status(400).json({ error: 'username is required' });
  }

  // tournament_winner_team_id is optional; allow null/undefined.
  let normalizedTeamId: number | null = null;
  if (tournament_winner_team_id !== null && tournament_winner_team_id !== undefined) {
    const n = Number.parseInt(String(tournament_winner_team_id), 10);
    if (!Number.isFinite(n) || n <= 0) {
      return res.status(400).json({ error: 'tournament_winner_team_id must be a positive integer or null' });
    }
    normalizedTeamId = n;
  }

  try {
    const user = await usersService.createUser({
      username: username.trim(),
      email,
      tournament_winner_team_id: normalizedTeamId,
    });
    res.status(201).json(user);
  } catch (error) {
    if (error instanceof UserAlreadyExistsError) return res.status(400).json({ error: error.message });
    if (error instanceof UsernameTakenError) return res.status(400).json({ error: error.message });
    if (error instanceof TeamNotFoundError) return res.status(400).json({ error: error.message });
    if (error instanceof TournamentWinnerLockedAtSignupError) return res.status(400).json({ error: error.message });
    console.error('Unexpected error creating user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export const usersRouter = router;
