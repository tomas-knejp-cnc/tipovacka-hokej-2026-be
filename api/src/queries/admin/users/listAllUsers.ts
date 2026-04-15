import { DatabaseService } from '../../../db/db';

export interface AdminUser {
  id: number;
  email: string;
  username: string;
  tag: 'vip' | 'isport' | null;
  total_points: number;
  banned_at: string | null;
  tournament_winner_team_id: number | null;
  tournament_winner_points: number | null;
  tournament_winner_evaluated: boolean;
  created_at: string;
}

export async function listAllUsers(): Promise<AdminUser[]> {
  const db = new DatabaseService();
  const result = await db.query<AdminUser>(`
    SELECT
      id, email, username, tag, total_points, banned_at,
      tournament_winner_team_id, tournament_winner_points, tournament_winner_evaluated,
      created_at
    FROM users
    ORDER BY created_at DESC
  `);
  return result.rows;
}
