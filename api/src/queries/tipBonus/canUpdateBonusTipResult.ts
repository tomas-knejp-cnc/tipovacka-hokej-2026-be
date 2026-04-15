import { DatabaseService } from '../../db/db';

/**
 * A bonus tip for a match day can still be submitted/edited iff the
 * earliest match of that day has not yet started.
 * Returns false when the match day has no matches (treat as locked).
 */
export async function canUpdateBonusTipResult(matchDayId: number): Promise<boolean> {
  const db = new DatabaseService();
  const query = `
    SELECT (MIN(starts_at) > NOW()) AS can_update
    FROM matches
    WHERE match_day_id = $1
  `;
  const result = await db.query<{ can_update: boolean | null }>(query, [matchDayId]);
  return result.rows[0]?.can_update === true;
}
