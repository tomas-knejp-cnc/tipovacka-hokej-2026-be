import { DatabaseService } from '../../../db/db';

export class MatchDayInUseError extends Error {
  constructor() {
    super('Match day has matches referencing it and cannot be deleted');
    this.name = 'MatchDayInUseError';
  }
}

export async function deleteMatchDay(id: number): Promise<boolean> {
  const db = new DatabaseService();
  try {
    const result = await db.query('DELETE FROM match_days WHERE id = $1 RETURNING 1', [id]);
    return result.rows.length > 0;
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && (error as any).code === '23503') {
      throw new MatchDayInUseError();
    }
    throw error;
  }
}
