import { DatabaseService } from '../../db/db';
import { TipBonus } from '../../types/queries/tipBonus/TipBonus';

/**
 * Fetch a user's bonus tip for a match day.
 * Returns a synthetic TipBonus with id=null when no tip has been submitted
 * yet (callers treat that as "user can still submit"). Returns null if the
 * match day itself doesn't exist.
 */
export async function getTipBonusByUser(
  userEmail: string,
  matchDayId: number,
): Promise<TipBonus | null> {
  const db = new DatabaseService();
  const query = `
    SELECT
      md.id AS match_day_id,
      t.id,
      t.answer,
      COALESCE(t.evaluated, false) AS evaluated,
      t.points
    FROM match_days AS md
    LEFT JOIN users AS u
      ON LOWER(u.email) = LOWER($2)
    LEFT JOIN tip_bonuses AS t
      ON t.match_day_id = md.id AND t.user_id = u.id
    WHERE md.id = $1
    LIMIT 1
  `;
  try {
    const result = await db.query<TipBonus>(query, [matchDayId, userEmail]);
    return result.rows[0] ?? null;
  } catch (error) {
    console.error('Error fetching tip bonus by user:', error);
    throw new Error('Failed to fetch tip bonus by user');
  }
}
