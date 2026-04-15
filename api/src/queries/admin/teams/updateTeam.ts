import { DatabaseService } from '../../../db/db';
import { Team } from '../../../types/queries/teams/teamsWithPlayers';
import { TeamConflictError } from './createTeam';

export interface UpdateTeamParams {
  name?: string;
  flag_code?: string;
  group_code?: 'a' | 'b';
}

export async function updateTeam(id: number, params: UpdateTeamParams): Promise<Team | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  let p = 1;

  if (params.name !== undefined) {
    fields.push(`name = $${p++}`);
    values.push(params.name);
  }
  if (params.flag_code !== undefined) {
    fields.push(`flag_code = $${p++}`);
    values.push(params.flag_code);
  }
  if (params.group_code !== undefined) {
    fields.push(`group_code = $${p++}`);
    values.push(params.group_code);
  }

  if (fields.length === 0) {
    // No-op update — return current row.
    const db = new DatabaseService();
    const result = await db.query<Team>('SELECT id, name, flag_code, group_code FROM teams WHERE id = $1', [id]);
    return result.rows[0] ?? null;
  }

  values.push(id);
  const db = new DatabaseService();
  try {
    const result = await db.query<Team>(
      `UPDATE teams SET ${fields.join(', ')} WHERE id = $${p} RETURNING id, name, flag_code, group_code`,
      values,
    );
    return result.rows[0] ?? null;
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && (error as any).code === '23505') {
      throw new TeamConflictError('A team with this name or flag_code already exists');
    }
    throw error;
  }
}
