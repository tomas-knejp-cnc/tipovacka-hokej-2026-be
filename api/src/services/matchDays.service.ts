import { getMatchDaysWithMatches } from '../queries/matchDays/getMatchDaysWithMatches';
import { getMatchDayById } from '../queries/matchDays/getMatchDayById';
import { MatchDayWithMatches } from '../types/queries/matchDays/matchDayWithMatches';
import { MatchDayById } from '../types/queries/matchDays/matchDayById';

export class MatchDaysService {
  async getMatchDaysWithMatches(): Promise<MatchDayWithMatches[]> {
    return getMatchDaysWithMatches();
  }

  async getMatchDayById(matchDayId: number): Promise<MatchDayById | null> {
    return getMatchDayById(matchDayId);
  }
}
