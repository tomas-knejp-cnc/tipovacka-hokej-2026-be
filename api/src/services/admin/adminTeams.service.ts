import { listAllTeams } from '../../queries/admin/teams/listAllTeams';
import { createTeam, CreateTeamParams, TeamConflictError } from '../../queries/admin/teams/createTeam';
import { updateTeam, UpdateTeamParams } from '../../queries/admin/teams/updateTeam';
import { deleteTeam, TeamInUseError } from '../../queries/admin/teams/deleteTeam';
import { Team } from '../../types/queries/teams/teamsWithPlayers';

export { TeamConflictError, TeamInUseError };

export class AdminTeamsService {
  list(): Promise<Team[]> {
    return listAllTeams();
  }
  create(params: CreateTeamParams): Promise<Team> {
    return createTeam(params);
  }
  update(id: number, params: UpdateTeamParams): Promise<Team | null> {
    return updateTeam(id, params);
  }
  delete(id: number): Promise<boolean> {
    return deleteTeam(id);
  }
}
