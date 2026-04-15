import { DatabaseService } from '../../db/db';

export interface MatchTipUpdate {
  tip_id: number;
  points: number;
}

/**
 * Bulk-update evaluated match tips. Sets points and marks evaluated = true.
 * Uses unnest arrays so everything is properly parameterised — no string
 * concatenation.
 */
export async function updateMatchTips(tips: MatchTipUpdate[]): Promise<void> {
  if (tips.length === 0) return;
  const db = new DatabaseService();
  const query = `
    UPDATE tip_matches AS t
    SET points = u.points,
        evaluated = true
    FROM (
      SELECT unnest($1::bigint[]) AS id,
             unnest($2::int[])    AS points
    ) AS u
    WHERE t.id = u.id
  `;
  try {
    await db.query(query, [
      tips.map(t => t.tip_id),
      tips.map(t => t.points),
    ]);
  } catch (error) {
    console.error('Error updating match tips:', error);
    throw new Error('Failed to update match tips');
  }
}
