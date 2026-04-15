import { DatabaseService } from '../../db/db';

export interface MatchDayBonusQuestion {
  id: number;
  correct_answer: string | null;
}

/**
 * Fetch the bonus question ID and correct answer for a match day.
 * Returns null if the match day doesn't exist.
 * `correct_answer` may be null if admin hasn't set it yet — callers should
 * treat that as "cannot evaluate yet".
 */
export async function getMatchDayBonusQuestion(matchDayId: number): Promise<MatchDayBonusQuestion | null> {
  const db = new DatabaseService();
  const query = `
    SELECT id, bonus_question_correct_answer AS correct_answer
    FROM match_days
    WHERE id = $1
  `;
  try {
    const result = await db.query<MatchDayBonusQuestion>(query, [matchDayId]);
    return result.rows[0] ?? null;
  } catch (error) {
    console.error('Error fetching match day bonus question:', error);
    throw new Error('Failed to fetch match day bonus question');
  }
}
