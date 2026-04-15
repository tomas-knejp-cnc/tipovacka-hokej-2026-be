import { DatabaseService } from '../../db/db';

export interface MatchRegulationResult {
  match_id: number;
  regulation_score_a: number;
  regulation_score_b: number;
}

/**
 * Fetch a match's regulation-time score.
 * Returns null if the match doesn't exist OR has no regulation score yet.
 * Regulation score (po základní hrací době) is the only score used for tip
 * evaluation under the 2026 rules.
 */
export async function getMatchRegulationResult(matchId: number): Promise<MatchRegulationResult | null> {
  const db = new DatabaseService();
  const query = `
    SELECT
      id AS match_id,
      regulation_score_a,
      regulation_score_b
    FROM matches
    WHERE id = $1
      AND regulation_score_a IS NOT NULL
      AND regulation_score_b IS NOT NULL
  `;
  try {
    const result = await db.query<MatchRegulationResult>(query, [matchId]);
    return result.rows[0] ?? null;
  } catch (error) {
    console.error('Error fetching match regulation result:', error);
    throw new Error('Failed to fetch match regulation result');
  }
}
