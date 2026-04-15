export interface TipBonus {
  id: number | null;
  match_day_id: number;
  answer: string | null;
  evaluated: boolean;
  points: number | null;
}
