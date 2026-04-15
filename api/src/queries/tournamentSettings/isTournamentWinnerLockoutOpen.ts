import { DatabaseService } from '../../db/db';

/**
 * Check whether the tournament-winner tip is still accepting writes.
 * Returns true iff tournament_winner_lockout_at is null (not yet set) or in
 * the future.
 */
export async function isTournamentWinnerLockoutOpen(): Promise<boolean> {
  const db = new DatabaseService();
  const query = `
    SELECT (tournament_winner_lockout_at IS NULL OR tournament_winner_lockout_at > NOW()) AS is_open
    FROM tournament_settings
    WHERE id = 1
  `;
  const result = await db.query<{ is_open: boolean }>(query);
  return result.rows[0]?.is_open ?? true;
}
