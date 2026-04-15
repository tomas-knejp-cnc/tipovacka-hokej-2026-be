import { DatabaseService } from '../../../db/db';
import { AdminMatch } from './listAllMatches';

export class MatchReferenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MatchReferenceError';
  }
}

export interface CreateMatchParams {
  match_day_id: number;
  team_a_id: number;
  team_b_id: number;
  starts_at: string; // ISO timestamp
  group_code: 'a' | 'b' | 'playoff-quarter' | 'playoff-semi' | 'playoff-final';
}

export async function createMatch(params: CreateMatchParams): Promise<AdminMatch> {
  const db = new DatabaseService();
  try {
    const result = await db.query<AdminMatch>(
      `
        INSERT INTO matches (match_day_id, team_a_id, team_b_id, starts_at, group_code)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING
          id, match_day_id, team_a_id, team_b_id, starts_at, group_code,
          regulation_score_a, regulation_score_b, evaluated
      `,
      [params.match_day_id, params.team_a_id, params.team_b_id, params.starts_at, params.group_code],
    );
    return result.rows[0];
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error) {
      const code = (error as any).code;
      if (code === '23503') throw new MatchReferenceError('match_day_id or team id references a row that does not exist');
      if (code === '23514') throw new MatchReferenceError('team_a_id and team_b_id must be different');
    }
    throw error;
  }
}
