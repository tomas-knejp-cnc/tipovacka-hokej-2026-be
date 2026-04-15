import { DatabaseService } from '../../db/db';

export enum DeleteMinileagueResult {
  SUCCESS = 'SUCCESS',
  NOT_OWNER = 'NOT_OWNER',
  INVALID_MINILEAGUE = 'INVALID_MINILEAGUE',
}

/**
 * Delete a minileague. Only its owner can do this. Member rows cascade away
 * via the ON DELETE CASCADE FK on minileague_members.
 */
export async function deleteMinileague(
  minileagueId: number,
  userId: number,
): Promise<DeleteMinileagueResult> {
  const db = new DatabaseService();
  try {
    const existsAndOwner = await db.query<{ owner_user_id: number }>(
      'SELECT owner_user_id FROM minileagues WHERE id = $1',
      [minileagueId],
    );
    if (existsAndOwner.rows.length === 0) return DeleteMinileagueResult.INVALID_MINILEAGUE;
    if (existsAndOwner.rows[0].owner_user_id !== userId) return DeleteMinileagueResult.NOT_OWNER;

    const result = await db.query(
      'DELETE FROM minileagues WHERE id = $1 RETURNING 1',
      [minileagueId],
    );
    return result.rows.length > 0 ? DeleteMinileagueResult.SUCCESS : DeleteMinileagueResult.INVALID_MINILEAGUE;
  } catch (error) {
    console.error('Error deleting minileague:', error);
    return DeleteMinileagueResult.INVALID_MINILEAGUE;
  }
}
