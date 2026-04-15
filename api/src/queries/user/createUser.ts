import { DatabaseService } from '../../db/db';
import { CreateUserParams, CreateUserResult } from '../../types/queries/user/createUser';

/**
 * Insert a new user row. Validates uniqueness (email, username) and,
 * if a tournament_winner_team_id is provided, that the referenced team
 * exists. Runs inside a transaction so partial inserts are rolled back.
 */
export async function createUser(params: CreateUserParams): Promise<CreateUserResult> {
  const { username, email, tournament_winner_team_id } = params;
  const db = new DatabaseService();

  return db.transaction(async (client: any) => {
    const emailExists = await client.query(
      'SELECT 1 FROM users WHERE LOWER(email) = LOWER($1)',
      [email],
    );
    if (emailExists.rows.length > 0) {
      throw new Error('User already registered');
    }

    const usernameExists = await client.query(
      'SELECT 1 FROM users WHERE username = $1',
      [username],
    );
    if (usernameExists.rows.length > 0) {
      throw new Error('Username already taken');
    }

    if (tournament_winner_team_id !== null) {
      const teamExists = await client.query(
        'SELECT 1 FROM teams WHERE id = $1',
        [tournament_winner_team_id],
      );
      if (teamExists.rows.length === 0) {
        throw new Error('Team not found');
      }
    }

    const insertResult = await client.query(
      `
        INSERT INTO users (email, username, tournament_winner_team_id)
        VALUES ($1, $2, $3)
        RETURNING id, email, username, total_points, tournament_winner_team_id
      `,
      [email, username, tournament_winner_team_id],
    );

    return insertResult.rows[0] as CreateUserResult;
  });
}
