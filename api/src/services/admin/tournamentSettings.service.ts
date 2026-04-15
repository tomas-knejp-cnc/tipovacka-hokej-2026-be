import {
  getTournamentSettings,
  TournamentSettings,
} from '../../queries/admin/tournamentSettings/getTournamentSettings';
import {
  updateTournamentSettings,
  UpdateTournamentSettingsParams,
  TournamentSettingsTeamNotFoundError,
} from '../../queries/admin/tournamentSettings/updateTournamentSettings';

export { TournamentSettings, TournamentSettingsTeamNotFoundError };

export class TournamentSettingsService {
  get(): Promise<TournamentSettings> {
    return getTournamentSettings();
  }
  update(params: UpdateTournamentSettingsParams): Promise<TournamentSettings> {
    return updateTournamentSettings(params);
  }
}
