import { DatabaseService } from '../../../db/db';

export async function setUserTag(id: number, tag: 'vip' | 'isport' | null): Promise<boolean> {
  const db = new DatabaseService();
  const result = await db.query('UPDATE users SET tag = $1 WHERE id = $2 RETURNING 1', [tag, id]);
  return result.rows.length > 0;
}
