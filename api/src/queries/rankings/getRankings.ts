import { DatabaseService } from '../../db/db';
import { Rankings } from '../../types/queries/rankings/Rankings';

/**
 * Global rankings of all (non-banned) users by total points.
 * Ties share the same position (1224-style ranking).
 */
export async function getRankings(): Promise<Rankings> {
  const db = new DatabaseService();
  const query = `
    WITH user_points AS (
      SELECT username, tag, total_points AS points
      FROM users
      WHERE banned_at IS NULL
    )
    SELECT
      up.username,
      up.tag,
      up.points,
      (SELECT COUNT(*) + 1
         FROM user_points up2
         WHERE up2.points > up.points)::integer AS position
    FROM user_points up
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
