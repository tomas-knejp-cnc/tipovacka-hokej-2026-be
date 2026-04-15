import { DatabaseService } from '../../db/db';

export async function markMatchDayBonusAsEvaluated(matchDayId: number): Promise<void> {
  const db = new DatabaseService();
  try {
    await db.query(
      'UPDATE match_days SET bonus_question_evaluated = true WHERE id = $1',
      [matchDayId],
    );
  } catch (error) {
    console.error('Error marking match day bonus as evaluated:', error);
    throw new Error('Failed to mark match day bonus as evaluated');
  }
}
