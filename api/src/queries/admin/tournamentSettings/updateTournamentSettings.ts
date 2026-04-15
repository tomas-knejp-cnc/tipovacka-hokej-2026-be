import { DatabaseService } from '../../../db/db';
import { TournamentSettings } from './getTournamentSettings';

export class TournamentSettingsTeamNotFoundError extends Error {
  constructor() {
    super('tournament_winner_team_id does not reference an existing team');
    this.name = 'TournamentSettingsTeamNotFoundError';
  }
}

export interface UpdateTournamentSettingsParams {
  tournament_start_at?: string | null;
  tournament_winner_lockout_at?: string | null;
  tournament_winner_team_id?: number | null;
}

const ALLOWED_FIELDS: (keyof UpdateTournamentSettingsParams)[] = [
  'tournament_start_at',
  'tournament_winner_lockout_at',
  'tournament_winner_team_id',
];

export async function updateTournamentSettings(
  params: UpdateTournamentSettingsParams,
): Promise<TournamentSettings> {
  const fields: string[] = [];
  const values: unknown[] = [];
  let p = 1;

  for (const key of ALLOWED_FIELDS) {
    if (params[key] !== undefined) {
      fields.push(`${key} = $${p++}`);
      values.push(params[key]);
    }
  }

  const db = new DatabaseService();

  if (fields.length === 0) {
    const existing = await db.query<TournamentSettings>(
      `SELECT tournament_start_at, tournament_winner_lockout_at, tournament_winner_team_id
       FROM tournament_settings WHERE id = 1`,
    );
    return existing.rows[0];
  }

  try {
    const result = await db.query<TournamentSettings>(
      `
        UPDATE tournament_settings
        SET ${fields.join(', ')}
        WHERE id = 1
        RETURNING tournament_start_at, tournament_winner_lockout_at, tournament_winner_team_id
      `,
      values,
    );
    return result.rows[0];
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && (error as any).code === '23503') {
      throw new TournamentSettingsTeamNotFoundError();
    }
    throw error;
  }
}
