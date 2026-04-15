import { DatabaseService } from '../../../db/db';

export class TeamInUseError extends Error {
  constructor() {
    super('Team is referenced by matches or users and cannot be deleted');
    this.name = 'TeamInUseError';
  }
}

export async function deleteTeam(id: number): Promise<boolean> {
  const db = new DatabaseService();
  try {
    const result = await db.query('DELETE FROM teams WHERE id = $1 RETURNING 1', [id]);
    return result.rows.length > 0;
  } catch (error) {
    // foreign_key_violation = 23503
    if (error && typeof error === 'object' && 'code' in error && (error as any).code === '23503') {
      throw new TeamInUseError();
    }
    throw error;
  }
}
