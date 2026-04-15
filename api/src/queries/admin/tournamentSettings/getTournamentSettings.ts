import { DatabaseService } from '../../../db/db';

export interface TournamentSettings {
  tournament_start_at: string | null;
  tournament_winner_lockout_at: string | null;
  tournament_winner_team_id: number | null;
}

export async function getTournamentSettings(): Promise<TournamentSettings> {
  const db = new DatabaseService();
  const result = await db.query<TournamentSettings>(
    `SELECT tournament_start_at, tournament_winner_lockout_at, tournament_winner_team_id
     FROM tournament_settings
     WHERE id = 1`,
  );
  return result.rows[0] ?? {
    tournament_start_at: null,
    tournament_winner_lockout_at: null,
    tournament_winner_team_id: null,
  };
}
