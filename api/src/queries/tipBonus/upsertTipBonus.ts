import { DatabaseService } from '../../db/db';

export class UserNotFoundError extends Error {
  constructor(email: string) {
    super(`User ${email} not found`);
    this.name = 'UserNotFoundError';
  }
}

export class MatchDayNotFoundError extends Error {
  constructor(id: number) {
    super(`Match day ${id} not found`);
    this.name = 'MatchDayNotFoundError';
  }
}

/**
 * Insert or update a user's bonus-question answer for a match day.
 * Uses the `unique (user_id, match_day_id)` constraint on tip_bonuses as
 * the conflict target.
 */
export async function upsertTipBonus(
  userEmail: string,
  matchDayId: number,
  answer: string,
): Promise<void> {
  const db = new DatabaseService();

  const userRes = await db.query<{ id: number }>(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
    [userEmail],
  );
  if (userRes.rows.length === 0) throw new UserNotFoundError(userEmail);
  const userId = userRes.rows[0].id;

  const mdRes = await db.query<{ id: number }>(
    'SELECT id FROM match_days WHERE id = $1',
    [matchDayId],
  );
  if (mdRes.rows.length === 0) throw new MatchDayNotFoundError(matchDayId);

  await db.query(
    `
      INSERT INTO tip_bonuses (user_id, match_day_id, answer)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, match_day_id) DO UPDATE
        SET answer = EXCLUDED.answer
    `,
    [userId, matchDayId, answer],
  );
}
