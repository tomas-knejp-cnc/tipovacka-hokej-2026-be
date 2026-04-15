import { DatabaseService } from '../../db/db';
import { CreateMinileagueResponse } from '../../types/routes/createMinileague';

/**
 * Insert a new minileague and seed `minileague_members` with the owner.
 * Runs in a transaction so partial inserts roll back.
 */
export async function createMinileague(
  name: string,
  inviteCode: string,
  ownerId: number,
): Promise<CreateMinileagueResponse> {
  const db = new DatabaseService();
  return db.transaction(async (client: any) => {
    const inserted = await client.query(
      `
        INSERT INTO minileagues (name, invite_code, owner_user_id)
        VALUES ($1, $2, $3)
        RETURNING id, name, invite_code
      `,
      [name, inviteCode, ownerId],
    );
    const row = inserted.rows[0] as { id: number; name: string; invite_code: string };
    await client.query(
      'INSERT INTO minileague_members (minileague_id, user_id) VALUES ($1, $2)',
      [row.id, ownerId],
    );
    return { id: row.id, name: row.name, invite_code: row.invite_code };
  });
}
