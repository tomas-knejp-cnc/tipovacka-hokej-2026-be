import { DatabaseService } from '../../../db/db';
import { AdminMatch } from './listAllMatches';

/**
 * Write the regulation score for a match. Does NOT flip `evaluated` — that
 * happens separately via POST /api/evaluation/match/:id. The schema CHECK
 * `matches_evaluated_requires_regulation` guarantees these two concerns
 * remain consistent.
 *
 * Both scores must be non-negative integers; the route validates before
 * calling.
 */
export async function setMatchResult(
  id: number,
  regulationScoreA: number,
  regulationScoreB: number,
): Promise<AdminMatch | null> {
  const db = new DatabaseService();
  const result = await db.query<AdminMatch>(
    `
      UPDATE matches
      SET regulation_score_a = $1,
          regulation_score_b = $2
      WHERE id = $3
      RETURNING id, match_day_id, team_a_id, team_b_id, starts_at, group_code,
                regulation_score_a, regulation_score_b, evaluated
    `,
    [regulationScoreA, regulationScoreB, id],
  );
  return result.rows[0] ?? null;
}
