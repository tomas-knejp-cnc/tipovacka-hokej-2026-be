import { DatabaseService } from '../../db/db';

export enum JoinMinileagueResult {
  SUCCESS = 'SUCCESS',
  ALREADY_PARTICIPANT = 'ALREADY_PARTICIPANT',
  INVALID_CODE = 'INVALID_CODE',
}

/**
 * Add the user as a member of the minileague identified by the invite code.
 */
export async function joinMinileague(inviteCode: string, userId: number): Promise<JoinMinileagueResult> {
  const db = new DatabaseService();
  try {
    const leagueRow = await db.query<{ id: number }>(
      'SELECT id FROM minileagues WHERE invite_code = $1',
      [inviteCode],
    );
    if (leagueRow.rows.length === 0) return JoinMinileagueResult.INVALID_CODE;
    const minileagueId = leagueRow.rows[0].id;

    const alreadyMember = await db.query(
      'SELECT 1 FROM minileague_members WHERE minileague_id = $1 AND user_id = $2',
      [minileagueId, userId],
    );
    if (alreadyMember.rows.length > 0) return JoinMinileagueResult.ALREADY_PARTICIPANT;

    await db.query(
      'INSERT INTO minileague_members (minileague_id, user_id) VALUES ($1, $2)',
      [minileagueId, userId],
    );
    return JoinMinileagueResult.SUCCESS;
  } catch (error) {
    console.error('Error joining minileague:', error);
    return JoinMinileagueResult.INVALID_CODE;
  }
}
