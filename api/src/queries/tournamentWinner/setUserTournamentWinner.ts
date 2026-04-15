import { DatabaseService } from '../../db/db';

export class TournamentWinnerTeamNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TournamentWinnerTeamNotFoundError';
  }
}

export class UserNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserNotFoundError';
  }
}

/**
 * Persist a user's tournament-winner pick.
 * Callers should first check isTournamentWinnerLockoutOpen() and reject
 * requests at the route layer; this query does NOT enforce lockout.
 */
export async function setUserTournamentWinner(email: string, teamId: number): Promise<void> {
  const db = new DatabaseService();

  // Validate team exists before attempting the update so we can throw a
  // meaningful error instead of an FK violation.
  const teamCheck = await db.query<{ id: number }>(
    'SELECT id FROM teams WHERE id = $1',
    [teamId],
  );
  if (teamCheck.rows.length === 0) {
    throw new TournamentWinnerTeamNotFoundError(`Team ${teamId} not found`);
  }

  const result = await db.query(
    `
      UPDATE users
      SET tournament_winner_team_id = $1
      WHERE LOWER(email) = LOWER($2)
    `,
    [teamId, email],
  );

  if (result.rowCount === 0) {
    throw new UserNotFoundError(`User with email ${email} not found`);
  }
}
