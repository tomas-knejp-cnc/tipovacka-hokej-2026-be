export interface CreateUserParams {
  username: string;
  email: string;
  tournament_winner_team_id: number | null;
}

export interface CreateUserResult {
  id: number;
  username: string;
  email: string;
  total_points: number;
  tournament_winner_team_id: number | null;
}
