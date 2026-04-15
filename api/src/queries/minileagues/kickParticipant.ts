import { DatabaseService } from '../../db/db';

export enum KickParticipantResult {
  SUCCESS = 'SUCCESS',
  NOT_OWNER = 'NOT_OWNER',
  NOT_PARTICIPANT = 'NOT_PARTICIPANT',
  CANNOT_KICK_SELF = 'CANNOT_KICK_SELF',
  INVALID_MINILEAGUE = 'INVALID_MINILEAGUE',
}

/**
 * Remove a participant from a minileague. Only the owner can kick; owners
 * can't kick themselves.
 */
export async function kickParticipant(
  minileagueId: number,
  ownerUserId: number,
  participantUsername: string,
): Promise<KickParticipantResult> {
  const db = new DatabaseService();
  try {
    const leagueRow = await db.query<{ owner_user_id: number }>(
      'SELECT owner_user_id FROM minileagues WHERE id = $1',
      [minileagueId],
    );
    if (leagueRow.rows.length === 0) return KickParticipantResult.INVALID_MINILEAGUE;
    if (leagueRow.rows[0].owner_user_id !== ownerUserId) return KickParticipantResult.NOT_OWNER;

    const participantRow = await db.query<{ id: number; username: string }>(
      `
        SELECT u.id, u.username
        FROM users u
        JOIN minileague_members mm ON mm.user_id = u.id
        WHERE mm.minileague_id = $1 AND u.username = $2
      `,
      [minileagueId, participantUsername],
    );
    if (participantRow.rows.length === 0) return KickParticipantResult.NOT_PARTICIPANT;

    if (participantRow.rows[0].id === ownerUserId) {
      return KickParticipantResult.CANNOT_KICK_SELF;
    }

    const result = await db.query(
      'DELETE FROM minileague_members WHERE minileague_id = $1 AND user_id = $2 RETURNING 1',
      [minileagueId, participantRow.rows[0].id],
    );
    return result.rows.length > 0 ? KickParticipantResult.SUCCESS : KickParticipantResult.NOT_PARTICIPANT;
  } catch (error) {
    console.error('Error kicking participant:', error);
    return KickParticipantResult.NOT_PARTICIPANT;
  }
}
