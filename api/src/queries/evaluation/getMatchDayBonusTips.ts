import { DatabaseService } from '../../db/db';

export interface BonusTip {
  tip_id: number;
  answer: string;
}

/**
 * Fetch every user's bonus-question answer for a match day.
 */
export async function getMatchDayBonusTips(matchDayId: number): Promise<BonusTip[]> {
  const db = new DatabaseService();
  const query = `
    SELECT id AS tip_id, answer
    FROM tip_bonuses
    WHERE match_day_id = $1
  `;
  try {
    const result = await db.query<BonusTip>(query, [matchDayId]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching match day bonus tips:', error);
    throw new Error('Failed to fetch match day bonus tips');
  }
}
