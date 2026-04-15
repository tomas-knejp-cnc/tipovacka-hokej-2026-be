import { DatabaseService } from '../../../db/db';
import { Team } from '../../../types/queries/teams/teamsWithPlayers';

export async function listAllTeams(): Promise<Team[]> {
  const db = new DatabaseService();
  const result = await db.query<Team>(
    'SELECT id, name, flag_code, group_code FROM teams ORDER BY name',
  );
  return result.rows;
}
