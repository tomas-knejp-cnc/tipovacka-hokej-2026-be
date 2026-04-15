import { getTeamsWithPlayers } from '../queries/teams/getTeamsWithPlayers';
import { getTeamById } from '../queries/teams/getTeamById';
import { Team } from '../types/queries/teams/teamsWithPlayers';
import { TeamById } from '../types/queries/teams/teamById';

/**
 * Service for team queries. Player-related utilities were removed in the
 * 2026 rewrite when the `player` entity was dropped.
 */
export class TeamsService {
  async getTeamsWithPlayers(): Promise<Team[]> {
    return getTeamsWithPlayers();
  }

  async getTeamById(teamId: number): Promise<TeamById | null> {
    return getTeamById(teamId);
  }
}
