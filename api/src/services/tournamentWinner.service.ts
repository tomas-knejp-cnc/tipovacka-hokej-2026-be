import { getUserTournamentWinner, UserTournamentWinner } from '../queries/tournamentWinner/getUserTournamentWinner';
import {
  setUserTournamentWinner,
  TournamentWinnerTeamNotFoundError,
  UserNotFoundError,
} from '../queries/tournamentWinner/setUserTournamentWinner';
import { isTournamentWinnerLockoutOpen } from '../queries/tournamentSettings/isTournamentWinnerLockoutOpen';

export class TournamentWinnerLockedError extends Error {
  constructor() {
    super('Tournament-winner lockout has passed');
    this.name = 'TournamentWinnerLockedError';
  }
}

export { TournamentWinnerTeamNotFoundError, UserNotFoundError };

export class TournamentWinnerService {
  async getForUser(email: string): Promise<UserTournamentWinner | null> {
    return getUserTournamentWinner(email);
  }

  /**
   * Persist a new tournament-winner pick for the user.
   * Throws TournamentWinnerLockedError if the admin-configured lockout has
   * already passed.
   */
  async setForUser(email: string, teamId: number): Promise<void> {
    const open = await isTournamentWinnerLockoutOpen();
    if (!open) {
      throw new TournamentWinnerLockedError();
    }
    await setUserTournamentWinner(email, teamId);
  }
}
