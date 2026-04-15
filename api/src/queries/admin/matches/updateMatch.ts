import { DatabaseService } from '../../../db/db';
import { AdminMatch } from './listAllMatches';
import { MatchReferenceError } from './createMatch';

export interface UpdateMatchParams {
  match_day_id?: number;
  team_a_id?: number;
  team_b_id?: number;
  starts_at?: string;
  group_code?: 'a' | 'b' | 'playoff-quarter' | 'playoff-semi' | 'playoff-final';
}

const ALLOWED_FIELDS: (keyof UpdateMatchParams)[] = [
  'match_day_id',
  'team_a_id',
  'team_b_id',
  'starts_at',
  'group_code',
];

export async function updateMatch(id: number, params: UpdateMatchParams): Promise<AdminMatch | null> {
  const db = new DatabaseService();
  const fields: string[] = [];
  const values: unknown[] = [];
  let p = 1;

  for (const key of ALLOWED_FIELDS) {
    if (params[key] !== undefined) {
      fields.push(`${key} = $${p++}`);
      values.push(params[key]);
    }
  }

  if (fields.length === 0) {
    const current = await db.query<AdminMatch>(
      `SELECT id, match_day_id, team_a_id, team_b_id, starts_at, group_code,
              regulation_score_a, regulation_score_b, evaluated
       FROM matches WHERE id = $1`,
      [id],
    );
    return current.rows[0] ?? null;
  }

  values.push(id);
  try {
    const result = await db.query<AdminMatch>(
      `
        UPDATE matches SET ${fields.join(', ')} WHERE id = $${p}
        RETURNING id, match_day_id, team_a_id, team_b_id, starts_at, group_code,
                  regulation_score_a, regulation_score_b, evaluated
      `,
      values,
    );
    return result.rows[0] ?? null;
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error) {
      const code = (error as any).code;
      if (code === '23503') throw new MatchReferenceError('match_day_id or team id references a row that does not exist');
      if (code === '23514') throw new MatchReferenceError('team_a_id and team_b_id must be different');
    }
    throw error;
  }
}
