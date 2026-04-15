import { DatabaseService } from '../../db/db';
import { TipMatchScore } from '../../types/queries/tipMatchScores/tipMatchScore';

/**
 * Fetch every match tip for a user, ordered by match start time.
 */
export async function getTipMatchScoresByUser(userEmail: string): Promise<TipMatchScore[]> {
  const db = new DatabaseService();
  const query = `
    SELECT
      t.id,
      t.user_id,
      t.match_id,
      t.tip_a,
      t.tip_b,
      t.points,
      t.evaluated
    FROM tip_matches AS t
    JOIN users   AS u ON u.id = t.user_id
    JOIN matches AS m ON m.id = t.match_id
    WHERE LOWER(u.email) = LOWER($1)
    ORDER BY m.starts_at ASC
  `;
  const result = await db.query<TipMatchScore>(query, [userEmail]);
  return result.rows;
}
