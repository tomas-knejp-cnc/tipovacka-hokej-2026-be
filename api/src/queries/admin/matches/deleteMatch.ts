import { DatabaseService } from '../../../db/db';

export async function deleteMatch(id: number): Promise<boolean> {
  const db = new DatabaseService();
  // tip_matches cascade on match deletion; no in-use error to surface.
  const result = await db.query('DELETE FROM matches WHERE id = $1 RETURNING 1', [id]);
  return result.rows.length > 0;
}
