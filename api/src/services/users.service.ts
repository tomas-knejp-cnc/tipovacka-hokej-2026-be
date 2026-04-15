import { CreateUserResult } from '../types/queries/user/createUser';
import { CreateUserParams } from '../types/routes/createUser';
import { createUser } from '../queries/user/createUser';
import { getMinileaguesByUser } from '../queries/minileagues/getMinileaguesByUser';
import { Minileagues } from '../types/queries/minileagues/Minileagues';
import { authorizeMailhub, addContactToMailingHub } from './mailhub.service';
import { isTournamentWinnerLockoutOpen } from '../queries/tournamentSettings/isTournamentWinnerLockoutOpen';

export class UserAlreadyExistsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserAlreadyExistsError';
  }
}

export class UsernameTakenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UsernameTakenError';
  }
}

export class TeamNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TeamNotFoundError';
  }
}

export class TournamentWinnerLockedAtSignupError extends Error {
  constructor() {
    super('Tournament-winner lockout has passed; cannot set winner at signup');
    this.name = 'TournamentWinnerLockedAtSignupError';
  }
}

export class UsersService {
  private async addToMailhub(email: string): Promise<void> {
    try {
      const jwtToken = await authorizeMailhub();
      if (!jwtToken) {
        throw new Error('Failed to log in to Mailing Hub');
      }
      const response = await addContactToMailingHub(jwtToken, email);
      if (response.result !== 'Contact successfully added.') {
        console.log(response);
        throw new Error('Failed to add contact to Mailing Hub');
      }
      console.log(`Contact added to Mailing Hub: ${email}`);
    } catch (error) {
      console.error('Error adding user to Mailhub:', error);
      // Not a blocker — swallow.
    }
  }

  /**
   * Create a new user. Tournament-winner pick at signup is optional; if
   * provided and the tournament-winner lockout has passed, signup is
   * rejected with TournamentWinnerLockedAtSignupError.
   */
  async createUser(params: CreateUserParams): Promise<CreateUserResult> {
    if (params.tournament_winner_team_id !== null) {
      const open = await isTournamentWinnerLockoutOpen();
      if (!open) throw new TournamentWinnerLockedAtSignupError();
    }

    try {
      const user = await createUser({
        username: params.username,
        email: params.email,
        tournament_winner_team_id: params.tournament_winner_team_id,
      });

      // Fire-and-forget mailing-list registration.
      this.addToMailhub(params.email).catch(error => {
        console.error('Error adding user to Mailhub:', error);
      });

      return user;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'User already registered') {
          throw new UserAlreadyExistsError('User with this email already exists');
        }
        if (error.message === 'Username already taken') {
          throw new UsernameTakenError('Username is already taken');
        }
        if (error.message === 'Team not found') {
          throw new TeamNotFoundError('Specified tournament-winner team does not exist');
        }
      }
      throw error;
    }
  }

  /**
   * Get all minileagues where this user is a participant, with computed
   * positions and default prize-pool division. Minileague schema adapation
   * lives in Phase 2c.4.
   */
  async getMinileagues(userEmail: string): Promise<Minileagues> {
    const minileagues = await getMinileaguesByUser(userEmail);

    minileagues.minileagues.forEach(minileague => {
      const sortedParticipants = [...minileague.participants].sort((a, b) => b.points - a.points);

      let currentPosition = 1;
      let currentPoints = sortedParticipants[0]?.points;
      let skipCount = 0;

      sortedParticipants.forEach(participant => {
        if (participant.points !== currentPoints) {
          currentPosition += skipCount;
          currentPoints = participant.points;
          skipCount = 1;
        } else {
          skipCount++;
        }
        const original = minileague.participants.find(p => p.username === participant.username);
        if (original) {
          original.position = currentPosition;
        }
      });

      minileague.participants.sort((a, b) => a.position - b.position);

      if (!minileague.price_pool_division && minileague.price_pool !== null) {
        const defaultDivision: Record<string, number | null> = {};
        defaultDivision['1'] = minileague.price_pool;
        for (let i = 2; i <= sortedParticipants.length; i++) {
          defaultDivision[i.toString()] = null;
        }
        minileague.price_pool_division = defaultDivision;
      }
    });

    return minileagues;
  }
}
