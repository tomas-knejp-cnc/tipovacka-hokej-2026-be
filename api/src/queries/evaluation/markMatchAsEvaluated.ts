import { DatabaseService } from '../../db/db';

export async function markMatchAsEvaluated(matchId: number): Promise<void> {
  const db = new DatabaseService();
  try {
    await db.query('UPDATE matches SET evaluated = true WHERE id = $1', [matchId]);
  } catch (error) {
    console.error('Error marking match as evaluated:', error);
    throw new Error('Failed to mark match as evaluated');
  }
}
