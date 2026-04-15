import { DatabaseService } from '../../db/db';
import { Rankings } from '../../types/queries/rankings/Rankings';

/**
 * Rankings restricted to users with a non-null tag (vip or isport).
 * Uses DENSE_RANK so ties share positions with no gap.
 */
export async function getVipAndIsportRankings(): Promise<Rankings> {
  const db = new DatabaseService();
  const query = `
    WITH ranked_users AS (
      SELECT
        username,
        tag,
        total_points AS points,
        DENSE_RANK() OVER (ORDER BY total_points DESC)::integer AS position
      FROM users
      WHERE banned_at IS NULL
        AND tag IS NOT NULL
    )
    SELECT username, tag, points, position
    FROM ranked_users
    ORDER BY position ASC, username ASC
  `;
  try {
    const result = await db.query<Rankings['users'][0]>(query);
    return { users: result.rows };
  } catch (error) {
    console.error('Error fetching rankings:', error);
    throw new Error('Failed to fetch rankings');
  }
}
