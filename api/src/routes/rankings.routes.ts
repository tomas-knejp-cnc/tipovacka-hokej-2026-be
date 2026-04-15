import { Router } from "express";
import { RankingsService } from "../services/rankings.service";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();
const rankingsService = new RankingsService();

/**
 * @swagger
 * /api/rankings:
 *   get:
 *     summary: Get rankings of all users
 *     description: Returns rankings of all users ordered by their score, with proper position handling for ties.
 *     tags: [Rankings]
 *     responses:
 *       200:
 *         description: Rankings of all users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       username:
 *                         type: string
 *                       points:
 *                         type: number
 *                       position:
 *                         type: number
 *       500:
 *         description: Internal server error
 */
router.get('/', async (req, res) => {
    try {
        const rankings = await rankingsService.getRankings();
        res.json(rankings);
    } catch (error) {
        console.error('Error fetching rankings:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

/**
 * @swagger
 * /api/rankings/vip-and-isport:
 *   get:
 *     summary: Get rankings of users with tag that is not null
 *     description: Returns rankings of users with tag that is not null ordered by their score
 *     tags: [Rankings]
 *     responses:
 *       200:
 *         description: Rankings of users with tag that is not null
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       username:
 *                         type: string
 *                       points:
 *                         type: number
 *                       position:
 *                         type: number
 *       500:
 *         description: Internal server error
 */
router.get('/vip-and-isport', async (req, res) => {
    try {
        const rankings = await rankingsService.getVipAndIsportRankings();
        res.json(rankings);
    } catch (error) {
        console.error('Error fetching rankings:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

export const rankingsRouter = router; 