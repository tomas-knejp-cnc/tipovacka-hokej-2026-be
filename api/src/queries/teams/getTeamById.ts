import { DatabaseService } from '../../db/db';
import { TeamById } from '../../types/queries/teams/teamById';

export async function getTeamById(teamId: number): Promise<TeamById | null> {
  const db = new DatabaseService();
  const query = `
    SELECT id, name, flag_code, group_code
    FROM teams
    WHERE id = $1
  `;
  try {
    const result = await db.query<TeamById>(query, [teamId]);
    return result.rows[0] ?? null;
  } catch (error) {
    console.error('Error fetching team by ID:', error);
    throw new Error('Failed to fetch team by ID');
  }
}
