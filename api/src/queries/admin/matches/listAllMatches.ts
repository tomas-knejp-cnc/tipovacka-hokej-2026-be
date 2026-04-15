import { DatabaseService } from '../../../db/db';

export interface AdminMatch {
  id: number;
  match_day_id: number;
  team_a_id: number;
  team_b_id: number;
  starts_at: string;
  group_code: string;
  regulation_score_a: number | null;
  regulation_score_b: number | null;
  evaluated: boolean;
}

export async function listAllMatches(): Promise<AdminMatch[]> {
  const db = new DatabaseService();
  const result = await db.query<AdminMatch>(`
    SELECT
      id, match_day_id, team_a_id, team_b_id, starts_at, group_code,
      regulation_score_a, regulation_score_b, evaluated
    FROM matches
    ORDER BY starts_at, id
  `);
  return result.rows;
}
