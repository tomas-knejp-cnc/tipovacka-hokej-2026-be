import { DatabaseService } from '../../db/db';

export interface BonusTipUpdate {
  tip_id: number;
  points: number;
}

/**
 * Bulk-update evaluated bonus tips. Parameterised via unnest arrays.
 */
export async function updateBonusTips(tips: BonusTipUpdate[]): Promise<void> {
  if (tips.length === 0) return;
  const db = new DatabaseService();
  const query = `
    UPDATE tip_bonuses AS t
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
    console.error('Error updating bonus tips:', error);
    throw new Error('Failed to update bonus tips');
  }
}
