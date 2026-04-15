import { DatabaseService } from '../../db/db';

export interface UserTournamentWinner {
  tournament_winner_team_id: number | null;
  tournament_winner_evaluated: boolean;
  tournament_winner_points: number | null;
}

export async function getUserTournamentWinner(email: string): Promise<UserTournamentWinner | null> {
  const db = new DatabaseService();
  const query = `
    SELECT tournament_winner_team_id, tournament_winner_evaluated, tournament_winner_points
    FROM users
    WHERE LOWER(email) = LOWER($1)
  `;
  const result = await db.query<UserTournamentWinner>(query, [email]);
  return result.rows[0] ?? null;
}
