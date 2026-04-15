import { DatabaseService } from '../../../db/db';

export interface AdminMatchDay {
  id: number;
  name: string;
  date: string;
  bonus_question: string | null;
  bonus_question_help: string | null;
  bonus_question_type: 'yes_no' | 'abcd' | null;
  bonus_question_options: string[] | null;
  bonus_question_correct_answer: string | null;
  bonus_question_evaluated: boolean;
}

export async function listAllMatchDays(): Promise<AdminMatchDay[]> {
  const db = new DatabaseService();
  const result = await db.query<AdminMatchDay>(`
    SELECT
      id, name, date,
      bonus_question, bonus_question_help, bonus_question_type,
      bonus_question_options, bonus_question_correct_answer,
      bonus_question_evaluated
    FROM match_days
    ORDER BY date, id
  `);
  return result.rows;
}
