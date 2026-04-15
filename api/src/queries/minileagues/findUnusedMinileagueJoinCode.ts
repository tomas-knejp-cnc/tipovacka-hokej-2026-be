import { DatabaseService } from '../../db/db';

/**
 * Derive a unique invite code from the minileague name. Takes the first four
 * alphanumeric characters (uppercased) and appends `001`, `002`, ... as
 * needed until we find one not in use.
 *
 * (Filename is historical — the schema column is now `invite_code`, but we
 * keep the function name for call-site stability.)
 */
export async function findUnusedMinileagueJoinCode(name: string): Promise<string> {
  const db = new DatabaseService();

  const baseCode = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .substring(0, 4);

  let attempt = 1;
  let inviteCode = baseCode;

  while (attempt < 1000) {
    const result = await db.query(
      'SELECT 1 FROM minileagues WHERE invite_code = $1',
      [inviteCode],
    );
    if (result.rows.length === 0) return inviteCode;
    attempt++;
    inviteCode = `${baseCode}${attempt.toString().padStart(3, '0')}`;
  }

  throw new Error('Could not generate a unique invite code');
}
