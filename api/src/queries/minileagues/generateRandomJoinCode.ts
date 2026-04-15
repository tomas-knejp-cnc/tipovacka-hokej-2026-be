import { DatabaseService } from '../../db/db';

export enum GenerateRandomJoinCodeResult {
  SUCCESS = 'SUCCESS',
  NOT_OWNER = 'NOT_OWNER',
  INVALID_MINILEAGUE = 'INVALID_MINILEAGUE',
}

/**
 * Regenerate the invite code for a minileague. Only the owner can do this.
 * Generates 5–7 char alphanumeric codes until a non-conflicting one is
 * found, then updates the row.
 */
export async function generateRandomJoinCode(
  minileagueId: number,
  userId: number,
): Promise<{ result: GenerateRandomJoinCodeResult; joinCode?: string }> {
  const db = new DatabaseService();
  try {
    const ownerRow = await db.query<{ owner_user_id: number }>(
      'SELECT owner_user_id FROM minileagues WHERE id = $1',
      [minileagueId],
    );
    if (ownerRow.rows.length === 0) return { result: GenerateRandomJoinCodeResult.INVALID_MINILEAGUE };
    if (ownerRow.rows[0].owner_user_id !== userId) return { result: GenerateRandomJoinCodeResult.NOT_OWNER };

    const maxAttempts = 100;
    let inviteCode = '';
    let isUnique = false;
    for (let attempt = 0; attempt < maxAttempts && !isUnique; attempt++) {
      const length = Math.floor(Math.random() * 3) + 5;
      inviteCode = generateRandomString(length);
      const exists = await db.query('SELECT 1 FROM minileagues WHERE invite_code = $1', [inviteCode]);
      if (exists.rows.length === 0) isUnique = true;
    }
    if (!isUnique) throw new Error('Could not generate a unique invite code');

    const updated = await db.query<{ invite_code: string }>(
      'UPDATE minileagues SET invite_code = $1 WHERE id = $2 RETURNING invite_code',
      [inviteCode, minileagueId],
    );
    if (updated.rows.length === 0) return { result: GenerateRandomJoinCodeResult.INVALID_MINILEAGUE };

    return { result: GenerateRandomJoinCodeResult.SUCCESS, joinCode: updated.rows[0].invite_code };
  } catch (error) {
    console.error('Error generating random invite code:', error);
    return { result: GenerateRandomJoinCodeResult.INVALID_MINILEAGUE };
  }
}

function generateRandomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
