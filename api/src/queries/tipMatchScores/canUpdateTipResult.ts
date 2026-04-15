import { DatabaseService } from '../../db/db';

/**
 * Check whether a tip for this match can still be submitted/edited.
 * Returns true iff matches.starts_at > NOW().
 * Returns false if the match doesn't exist (caller should 404).
 */
export async function canUpdateTipResult(matchId: number): Promise<boolean> {
  const db = new DatabaseService();
  const result = await db.query<{ can_update: boolean }>(
    'SELECT (starts_at > NOW()) AS can_update FROM matches WHERE id = $1',
    [matchId],
  );
  return result.rows[0]?.can_update === true;
}
