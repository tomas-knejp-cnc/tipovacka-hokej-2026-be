export type TipMatchScore = {
  id: number;
  user_id: number;
  match_id: number;
  tip_a: number;
  tip_b: number;
  points: number | null;
  evaluated: boolean;
};
