import { DatabaseService } from '../../db/db';

export interface UserPointsUpdate {
  user_id: number;
  points: number;
}

/**
 * Bulk-update users.total_points using unnest arrays for parameterised safety.
 */
export async function updateUserPoints(users: UserPointsUpdate[]): Promise<void> {
  if (users.length === 0) return;
  const db = new DatabaseService();
  const query = `
    UPDATE users AS u
    SET total_points = x.points
    FROM (
      SELECT unnest($1::bigint[]) AS id,
             unnest($2::int[])    AS points
    ) AS x
    WHERE u.id = x.id
  `;
  try {
    await db.query(query, [
      users.map(u => u.user_id),
      users.map(u => u.points),
    ]);
  } catch (error) {
    console.error('Error updating user points:', error);
    throw new Error('Failed to update user points');
  }
}
