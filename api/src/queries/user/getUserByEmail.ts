import { DatabaseService } from '../../db/db';
import { User } from '../../types/queries/user/user';

/**
 * Fetch a user by email (case-insensitive). Returns null if not found.
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  const db = new DatabaseService();
  const query = `
    SELECT
      id,
      email,
      username,
      total_points,
      tournament_winner_team_id,
      tournament_winner_evaluated,
      tournament_winner_points,
      tag,
      banned_at
    FROM users
    WHERE LOWER(email) = LOWER($1)
  `;
  try {
    const result = await db.query<User>(query, [email]);
    return result.rows[0] ?? null;
  } catch (error) {
    console.error('Error getting user record:', error);
    throw new Error('Failed to get user record');
  }
}
