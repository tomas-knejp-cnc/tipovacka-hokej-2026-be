import { DatabaseService } from '../../db/db';
import { Minileagues } from '../../types/queries/minileagues/Minileagues';

/**
 * Fetch every minileague the given user participates in, with its member
 * list (username + points + tag). `is_owner` is true iff the user is the
 * minileague's owner. Positions are computed client-side in the service.
 */
export async function getMinileaguesByUser(userEmail: string): Promise<Minileagues> {
  const db = new DatabaseService();
  const query = `
    WITH me AS (
      SELECT id FROM users WHERE LOWER(email) = LOWER($1)
    ),
    my_minileagues AS (
      SELECT
        m.id,
        m.name,
        m.invite_code,
        CAST(m.price_pool AS FLOAT) AS price_pool,
        m.price_pool_division,
        (m.owner_user_id = (SELECT id FROM me)) AS is_owner
      FROM minileagues AS m
      JOIN minileague_members AS mm ON mm.minileague_id = m.id
      WHERE mm.user_id = (SELECT id FROM me)
    ),
    participants AS (
      SELECT
        mm.minileague_id,
        json_agg(
          json_build_object(
            'username', u.username,
            'points',   COALESCE(u.total_points, 0),
            'tag',      u.tag
          )
        ) AS participants
      FROM minileague_members AS mm
      JOIN users AS u ON u.id = mm.user_id
      WHERE mm.minileague_id IN (SELECT id FROM my_minileagues)
      GROUP BY mm.minileague_id
    )
    SELECT
      mm.id,
      mm.name,
      mm.invite_code,
      mm.is_owner,
      p.participants,
      mm.price_pool,
      mm.price_pool_division
    FROM my_minileagues AS mm
    JOIN participants   AS p ON p.minileague_id = mm.id
    ORDER BY mm.name ASC
  `;
  try {
    const result = await db.query<Minileagues['minileagues'][0]>(query, [userEmail]);
    return { minileagues: result.rows };
  } catch (error) {
    console.error('Error fetching minileagues by user:', error);
    throw new Error('Failed to fetch minileagues by user');
  }
}
