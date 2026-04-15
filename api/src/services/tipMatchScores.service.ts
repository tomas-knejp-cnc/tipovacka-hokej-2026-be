import { upsertMatchTip, UserNotFoundError } from '../queries/tipMatchScores/upsertMatchTip';
import { getTipMatchScoresByUser } from '../queries/tipMatchScores/getTipMatchScoresByUser';
import { canUpdateTipResult } from '../queries/tipMatchScores/canUpdateTipResult';
import { TipMatchScore } from '../types/queries/tipMatchScores/tipMatchScore';

export class MatchLockedError extends Error {
  constructor() {
    super('Match has already started');
    this.name = 'MatchLockedError';
  }
}

export { UserNotFoundError };

export class TipMatchScoresService {
  async getTipMatchScoresByUser(userEmail: string): Promise<TipMatchScore[]> {
    return getTipMatchScoresByUser(userEmail);
  }

  /**
   * Create or update a user's tip for a specific match. Server-side lockout:
   * rejects with MatchLockedError once matches.starts_at has passed.
   */
  async upsertTipForMatch(
    matchId: number,
    userEmail: string,
    tipA: number,
    tipB: number,
  ): Promise<TipMatchScore> {
    const open = await canUpdateTipResult(matchId);
    if (!open) throw new MatchLockedError();
    return upsertMatchTip(matchId, userEmail, tipA, tipB);
  }
}
