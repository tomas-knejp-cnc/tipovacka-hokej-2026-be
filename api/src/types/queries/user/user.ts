export type User = {
  id: number;
  email: string;
  username: string;
  total_points: number;
  tournament_winner_team_id: number | null;
  tournament_winner_evaluated: boolean;
  tournament_winner_points: number | null;
  tag: 'vip' | 'isport' | null;
  banned_at: string | null;
};
