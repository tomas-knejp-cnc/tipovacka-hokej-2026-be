import { Router, Request, Response } from 'express';
import { TeamsService } from '../services/teams.service';
import { TeamsResponse } from '../types/routes/teams';
import { TeamByIdResponse } from '../types/routes/teamById';

const router = Router();
const teamsService = new TeamsService();

function parseNumericId(raw: string): number | null {
  const n = Number.parseInt(raw, 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
}

/**
 * @swagger
 * /api/teams:
 *   get:
 *     summary: Get all teams
 *     tags: [Teams]
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const teams = await teamsService.getTeamsWithPlayers();
    const response: TeamsResponse = { teams };
    res.json(response);
  } catch (error) {
    console.error('Error in teams route:', error);
    res.status(500).json({
      error: 'Failed to fetch teams',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * @swagger
 * /api/teams/{id}:
 *   get:
 *     summary: Get a team by ID
 *     tags: [Teams]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */
router.get('/:id', async (req: Request, res: Response) => {
  const id = parseNumericId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid team id' });

  try {
    const team = await teamsService.getTeamById(id);
    if (!team) {
      return res.status(404).json({
        error: 'Team not found',
        message: `No team found with ID ${req.params.id}`,
      });
    }
    const response: TeamByIdResponse = { team };
    res.json(response);
  } catch (error) {
    console.error('Error in team by ID route:', error);
    res.status(500).json({
      error: 'Failed to fetch team',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export const teamsRouter = router;
