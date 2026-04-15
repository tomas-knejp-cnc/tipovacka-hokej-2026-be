import { DatabaseService } from '../../db/db';
import { TipMatchScore } from '../../types/queries/tipMatchScores/tipMatchScore';

export class UserNotFoundError extends Error {
  constructor(email: string) {
    super(`User ${email} not found`);
    this.name = 'UserNotFoundError';
  }
}

/**
 * Insert or update a tip for (user, match). Uses the
 * `unique (user_id, match_id)` constraint on tip_matches as the conflict
 * target, so this is a single round-trip upsert.
 */
export async function upsertMatchTip(
  matchId: number,
  userEmail: string,
  tipA: number,
  tipB: number,
): Promise<TipMatchScore> {
  const db = new DatabaseService();

  const userRes = await db.query<{ id: number }>(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
    [userEmail],
  );
  if (userRes.rows.length === 0) {
    throw new UserNotFoundError(userEmail);
  }
  const userId = userRes.rows[0].id;

  const result = await db.query<TipMatchScore>(
    `
      INSERT INTO tip_matches (user_id, match_id, tip_a, tip_b)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (user_id, match_id) DO UPDATE
        SET tip_a = EXCLUDED.tip_a,
            tip_b = EXCLUDED.tip_b
      RETURNING id, user_id, match_id, tip_a, tip_b, points, evaluated
    `,
    [userId, matchId, tipA, tipB],
  );
  return result.rows[0];
}
