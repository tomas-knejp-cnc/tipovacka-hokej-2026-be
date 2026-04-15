import { DatabaseService } from '../../db/db';

export interface UserPoints {
  user_id: number;
  total_points: number;
}

/**
 * Aggregate total evaluated points per user. Sums:
 *   - match-tip points where tip_matches.evaluated = true
 *   - bonus-tip points where tip_bonuses.evaluated = true
 *   - tournament-winner points (already stored as 0 or 20 on users row once evaluated)
 *
 * Returns one row per user, even if they have no evaluated tips yet (their
 * total_points = 0). Callers feed the output into updateUserPoints to persist
 * users.total_points.
 */
export async function getEvaluatedTipsWithUsers(): Promise<UserPoints[]> {
  const db = new DatabaseService();
  const query = `
    SELECT
      u.id AS user_id,
      (
        COALESCE(m.pts, 0)
        + COALESCE(b.pts, 0)
        + COALESCE(u.tournament_winner_points, 0)
      )::int AS total_points
    FROM users AS u
    LEFT JOIN (
      SELECT user_id, SUM(points)::int AS pts
      FROM tip_matches
      WHERE evaluated = true
      GROUP BY user_id
    ) AS m ON m.user_id = u.id
    LEFT JOIN (
      SELECT user_id, SUM(points)::int AS pts
      FROM tip_bonuses
      WHERE evaluated = true
      GROUP BY user_id
    ) AS b ON b.user_id = u.id
  `;
  try {
    const result = await db.query<UserPoints>(query);
    return result.rows;
  } catch (error) {
    console.error('Error fetching evaluated tips with users:', error);
    throw new Error('Failed to fetch evaluated tips with users');
  }
}
