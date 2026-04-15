import { Router, Request, Response } from 'express';
import { MinileaguesService } from '../services/minileagues.service';
import { authenticateToken } from '../middlewares/auth.middleware';
import { CreateMinileagueRequest } from '../types/routes/createMinileague';
import { GenerateRandomJoinCodeResult } from '../queries/minileagues/generateRandomJoinCode';
import { UpdateMinileagueParams } from '../queries/minileagues/updateMinileague';

const router = Router();
const minileaguesService = new MinileaguesService();

function parseNumericId(raw: string): number | null {
  const n = Number.parseInt(raw, 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
}

/**
 * @openapi
 * /api/minileagues:
 *   post:
 *     summary: Create a new minileague
 *     tags: [Minileagues]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized - No email in token' });

    const params: CreateMinileagueRequest = req.body;
    const minileague = await minileaguesService.createMinileague(params, email);
    res.status(201).json(minileague);
  } catch (error) {
    console.error('Error creating minileague:', error);
    res.status(500).json({ error: 'Failed to create minileague' });
  }
});

/**
 * @openapi
 * /api/minileagues/join/{invite_code}:
 *   post:
 *     summary: Join a minileague using its invite code
 *     tags: [Minileagues]
 *     security:
 *       - bearerAuth: []
 */
router.post('/join/:invite_code', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized - No email in token' });

    const inviteCode = req.params.invite_code;
    const result = await minileaguesService.joinMinileague(inviteCode, email);
    res.status(200).json({ status: result });
  } catch (error) {
    console.error('Error joining minileague:', error);
    res.status(500).json({ error: 'Failed to join minileague' });
  }
});

/**
 * @openapi
 * /api/minileagues/{id}/participants/{username}:
 *   delete:
 *     summary: Kick a participant from a minileague (owner only)
 *     tags: [Minileagues]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id/participants/:username', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized - No email in token' });

    const id = parseNumericId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid minileague id' });

    const participantUsername = req.params.username;
    const result = await minileaguesService.kickParticipant(id, email, participantUsername);
    res.status(200).json({ status: result });
  } catch (error) {
    console.error('Error kicking participant:', error);
    res.status(500).json({ error: 'Failed to kick participant' });
  }
});

/**
 * @openapi
 * /api/minileagues/{id}/leave:
 *   post:
 *     summary: Leave a minileague as a participant (not for owner)
 *     tags: [Minileagues]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:id/leave', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized - No email in token' });

    const id = parseNumericId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid minileague id' });

    const result = await minileaguesService.leaveMinileague(id, email);
    res.status(200).json({ status: result });
  } catch (error) {
    console.error('Error leaving minileague:', error);
    res.status(500).json({ error: 'Failed to leave minileague' });
  }
});

/**
 * @openapi
 * /api/minileagues/{id}:
 *   delete:
 *     summary: Delete a minileague (owner only)
 *     tags: [Minileagues]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized - No email in token' });

    const id = parseNumericId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid minileague id' });

    const result = await minileaguesService.deleteMinileague(id, email);
    res.status(200).json({ status: result });
  } catch (error) {
    console.error('Error deleting minileague:', error);
    res.status(500).json({ error: 'Failed to delete minileague' });
  }
});

/**
 * @openapi
 * /api/minileagues/{id}:
 *   put:
 *     summary: Update a minileague (owner only)
 *     tags: [Minileagues]
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized - No email in token' });

    const id = parseNumericId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid minileague id' });

    const params: UpdateMinileagueParams = req.body;
    const result = await minileaguesService.updateMinileague(id, email, params);
    res.status(200).json({ status: result });
  } catch (error) {
    console.error('Error updating minileague:', error);
    res.status(500).json({ error: 'Failed to update minileague' });
  }
});

/**
 * @openapi
 * /api/minileagues/{id}/regenerate-invite-code:
 *   post:
 *     summary: Regenerate the invite code for a minileague (owner only)
 *     tags: [Minileagues]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:id/regenerate-invite-code', authenticateToken, async (req: Request, res: Response) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: 'Unauthorized - No email in token' });

    const id = parseNumericId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid minileague id' });

    const result = await minileaguesService.regenerateJoinCode(id, email);

    if (result.result === GenerateRandomJoinCodeResult.SUCCESS) {
      res.status(200).json({ status: result.result, invite_code: result.joinCode });
    } else {
      res.status(200).json({ status: result.result });
    }
  } catch (error) {
    console.error('Error regenerating invite code:', error);
    res.status(500).json({ error: 'Failed to regenerate invite code' });
  }
});

export const minileaguesRouter = router;
