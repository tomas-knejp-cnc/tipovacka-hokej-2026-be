import { DatabaseService } from '../../db/db';

/**
 * Read the admin-configured correct tournament-winner team id from the
 * tournament_settings singleton row. Returns null if not yet set.
 */
export async function getTournamentWinnerSetting(): Promise<number | null> {
  const db = new DatabaseService();
  const query = `
    SELECT tournament_winner_team_id
    FROM tournament_settings
    WHERE id = 1
  `;
  try {
    const result = await db.query<{ tournament_winner_team_id: number | null }>(query);
    return result.rows[0]?.tournament_winner_team_id ?? null;
  } catch (error) {
    console.error('Error fetching tournament winner setting:', error);
    throw new Error('Failed to fetch tournament winner setting');
  }
}
