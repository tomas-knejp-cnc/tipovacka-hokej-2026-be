import { DatabaseService } from '../../../db/db';

/**
 * Set the user's `banned_at` timestamp. Pass a Date/ISO string to ban,
 * or `null` to lift a ban.
 */
export async function setUserBanned(id: number, bannedAt: string | null): Promise<boolean> {
  const db = new DatabaseService();
  const result = await db.query(
    'UPDATE users SET banned_at = $1 WHERE id = $2 RETURNING 1',
    [bannedAt, id],
  );
  return result.rows.length > 0;
}
