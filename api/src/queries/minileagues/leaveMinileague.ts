import { DatabaseService } from '../../db/db';

export enum LeaveMinileagueResult {
  SUCCESS = 'SUCCESS',
  NOT_PARTICIPANT = 'NOT_PARTICIPANT',
  IS_OWNER = 'IS_OWNER',
  INVALID_MINILEAGUE = 'INVALID_MINILEAGUE',
}

/**
 * Leave a minileague as a participant. Owners can't leave (they must delete
 * the minileague instead).
 */
export async function leaveMinileague(
  minileagueId: number,
  userId: number,
): Promise<LeaveMinileagueResult> {
  const db = new DatabaseService();
  try {
    const leagueRow = await db.query<{ owner_user_id: number }>(
      'SELECT owner_user_id FROM minileagues WHERE id = $1',
      [minileagueId],
    );
    if (leagueRow.rows.length === 0) return LeaveMinileagueResult.INVALID_MINILEAGUE;
    if (leagueRow.rows[0].owner_user_id === userId) return LeaveMinileagueResult.IS_OWNER;

    const result = await db.query(
      'DELETE FROM minileague_members WHERE minileague_id = $1 AND user_id = $2 RETURNING 1',
      [minileagueId, userId],
    );
    return result.rows.length > 0 ? LeaveMinileagueResult.SUCCESS : LeaveMinileagueResult.NOT_PARTICIPANT;
  } catch (error) {
    console.error('Error leaving minileague:', error);
    return LeaveMinileagueResult.NOT_PARTICIPANT;
  }
}
