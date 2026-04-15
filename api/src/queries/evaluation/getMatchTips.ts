import { DatabaseService } from '../../db/db';

export interface MatchTip {
  tip_id: number;
  tip_a: number;
  tip_b: number;
}

/**
 * Fetch every user's tip for a given match.
 */
export async function getMatchTips(matchId: number): Promise<MatchTip[]> {
  const db = new DatabaseService();
  const query = `
    SELECT id AS tip_id, tip_a, tip_b
    FROM tip_matches
    WHERE match_id = $1
  `;
  try {
    const result = await db.query<MatchTip>(query, [matchId]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching match tips:', error);
    throw new Error('Failed to fetch match tips');
  }
}
