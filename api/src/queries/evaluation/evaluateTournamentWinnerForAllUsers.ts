import { DatabaseService } from '../../db/db';

export interface TournamentWinnerEvaluationResult {
  users_evaluated: number;
  correct_count: number;
}

/**
 * For every user: if their tournament_winner_team_id matches the correct id,
 * store 20 points; otherwise store 0. Mark all users as evaluated for the
 * tournament-winner tip.
 * Returns summary counts for the caller.
 */
export async function evaluateTournamentWinnerForAllUsers(
  correctTeamId: number,
): Promise<TournamentWinnerEvaluationResult> {
  const db = new DatabaseService();
  const query = `
    WITH updated AS (
      UPDATE users
      SET
        tournament_winner_points = CASE WHEN tournament_winner_team_id = $1 THEN 20 ELSE 0 END,
        tournament_winner_evaluated = true
      RETURNING tournament_winner_team_id
    )
    SELECT
      COUNT(*)::int AS users_evaluated,
      COUNT(*) FILTER (WHERE tournament_winner_team_id = $1)::int AS correct_count
    FROM updated
  `;
  try {
    const result = await db.query<TournamentWinnerEvaluationResult>(query, [correctTeamId]);
    return result.rows[0] ?? { users_evaluated: 0, correct_count: 0 };
  } catch (error) {
    console.error('Error evaluating tournament winner:', error);
    throw new Error('Failed to evaluate tournament winner');
  }
}
