import { getTipBonusByUser } from '../queries/tipBonus/getTipBonusByUser';
import {
  upsertTipBonus,
  UserNotFoundError,
  MatchDayNotFoundError,
} from '../queries/tipBonus/upsertTipBonus';
import { canUpdateBonusTipResult } from '../queries/tipBonus/canUpdateBonusTipResult';
import { TipBonus } from '../types/queries/tipBonus/TipBonus';

export class BonusLockedError extends Error {
  constructor() {
    super('Bonus question submission window has closed');
    this.name = 'BonusLockedError';
  }
}

export { UserNotFoundError, MatchDayNotFoundError };

export class TipBonusService {
  async getTipBonusByUser(userEmail: string, matchDayId: number): Promise<TipBonus | null> {
    return getTipBonusByUser(userEmail, matchDayId);
  }

  /**
   * Upsert the user's answer. Rejected with BonusLockedError once the
   * earliest match of the day has started.
   */
  async saveTipBonus(userEmail: string, matchDayId: number, answer: string): Promise<TipBonus | null> {
    const open = await canUpdateBonusTipResult(matchDayId);
    if (!open) throw new BonusLockedError();
    await upsertTipBonus(userEmail, matchDayId, answer);
    return getTipBonusByUser(userEmail, matchDayId);
  }
}
