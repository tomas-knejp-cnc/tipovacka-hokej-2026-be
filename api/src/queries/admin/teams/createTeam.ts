import { DatabaseService } from '../../../db/db';
import { Team } from '../../../types/queries/teams/teamsWithPlayers';

export class TeamConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TeamConflictError';
  }
}

export interface CreateTeamParams {
  name: string;
  flag_code: string;
  group_code: 'a' | 'b';
}

export async function createTeam(params: CreateTeamParams): Promise<Team> {
  const db = new DatabaseService();
  try {
    const result = await db.query<Team>(
      `
        INSERT INTO teams (name, flag_code, group_code)
        VALUES ($1, $2, $3)
        RETURNING id, name, flag_code, group_code
      `,
      [params.name, params.flag_code, params.group_code],
    );
    return result.rows[0];
  } catch (error) {
    // Postgres unique_violation = 23505
    if (error && typeof error === 'object' && 'code' in error && (error as any).code === '23505') {
      throw new TeamConflictError('A team with this name or flag_code already exists');
    }
    throw error;
  }
}
