import { DatabaseService } from '../../db/db';
import { Team } from '../../types/queries/teams/teamsWithPlayers';

/**
 * Fetch every team. Filename is historical — players are no longer part of
 * the 2026 schema.
 */
export async function getTeamsWithPlayers(): Promise<Team[]> {
  const db = new DatabaseService();
  const query = `
    SELECT id, name, flag_code, group_code
    FROM teams
    ORDER BY name
  `;
  try {
    const result = await db.query<Team>(query);
    return result.rows;
  } catch (error) {
    console.error('Error fetching teams:', error);
    throw new Error('Failed to fetch teams');
  }
}
