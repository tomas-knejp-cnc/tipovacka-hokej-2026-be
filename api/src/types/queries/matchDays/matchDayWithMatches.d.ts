export interface MatchTeam {
  id: number;
  name: string;
  flag_code: string;
}

export interface Match {
  match_id: number;
  match_group: string;
  team_a: MatchTeam;
  team_b: MatchTeam;
  starts_at: string; // ISO timestamp
  evaluated: boolean;
  regulation_score_a: number | null;
  regulation_score_b: number | null;
}

export interface MatchDayWithMatches {
  match_day_id: number;
  match_day_name: string;
  match_day_date: string; // ISO date
  bonus_question: string | null;
  bonus_question_help: string | null;
  bonus_question_type: 'yes_no' | 'abcd' | null;
  bonus_question_options: string[] | null;
  bonus_question_correct_answer: string | null;
  bonus_question_evaluated: boolean;
  grouped_matches: Record<string, Match[]>;
}
