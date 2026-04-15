import { DatabaseService } from '../../db/db';

export enum UpdateMinileagueResult {
  SUCCESS = 'SUCCESS',
  NOT_OWNER = 'NOT_OWNER',
  INVALID_MINILEAGUE = 'INVALID_MINILEAGUE',
  INVALID_PRICE_POOL = 'INVALID_PRICE_POOL',
}

export interface UpdateMinileagueParams {
  name?: string;
  price_pool?: number | null;
  price_pool_division?: Record<string, number | null> | null;
}

/**
 * Update allowed fields on a minileague. Owner-only. Accepts any subset of
 * { name, price_pool, price_pool_division }.
 */
export async function updateMinileague(
  minileagueId: number,
  userId: number,
  params: UpdateMinileagueParams,
): Promise<UpdateMinileagueResult> {
  const db = new DatabaseService();
  try {
    const leagueRow = await db.query<{ owner_user_id: number }>(
      'SELECT owner_user_id FROM minileagues WHERE id = $1',
      [minileagueId],
    );
    if (leagueRow.rows.length === 0) return UpdateMinileagueResult.INVALID_MINILEAGUE;
    if (leagueRow.rows[0].owner_user_id !== userId) return UpdateMinileagueResult.NOT_OWNER;

    if (params.price_pool !== undefined && params.price_pool !== null && params.price_pool < 0) {
      return UpdateMinileagueResult.INVALID_PRICE_POOL;
    }

    const fields: string[] = [];
    const values: any[] = [];
    let p = 1;

    if (params.name !== undefined) {
      fields.push(`name = $${p++}`);
      values.push(params.name);
    }
    if (params.price_pool !== undefined) {
      fields.push(`price_pool = $${p++}`);
      values.push(params.price_pool);
    }
    if (params.price_pool_division !== undefined) {
      fields.push(`price_pool_division = $${p++}`);
      values.push(params.price_pool_division);
    }

    if (fields.length === 0) return UpdateMinileagueResult.SUCCESS;

    values.push(minileagueId);
    const result = await db.query(
      `UPDATE minileagues SET ${fields.join(', ')} WHERE id = $${p} RETURNING 1`,
      values,
    );
    return result.rows.length > 0 ? UpdateMinileagueResult.SUCCESS : UpdateMinileagueResult.INVALID_MINILEAGUE;
  } catch (error) {
    console.error('Error updating minileague:', error);
    return UpdateMinileagueResult.INVALID_MINILEAGUE;
  }
}
