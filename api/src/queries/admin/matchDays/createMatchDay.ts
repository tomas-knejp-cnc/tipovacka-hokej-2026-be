import { DatabaseService } from '../../../db/db';
import { AdminMatchDay } from './listAllMatchDays';

export interface CreateMatchDayParams {
  name: string;
  date: string; // ISO date (YYYY-MM-DD)
  bonus_question: string | null;
  bonus_question_help: string | null;
  bonus_question_type: 'yes_no' | 'abcd' | null;
  bonus_question_options: string[] | null;
  bonus_question_correct_answer: string | null;
}

export async function createMatchDay(params: CreateMatchDayParams): Promise<AdminMatchDay> {
  const db = new DatabaseService();
  const result = await db.query<AdminMatchDay>(
    `
      INSERT INTO match_days (
        name, date,
        bonus_question, bonus_question_help, bonus_question_type,
        bonus_question_options, bonus_question_correct_answer
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING
        id, name, date,
        bonus_question, bonus_question_help, bonus_question_type,
        bonus_question_options, bonus_question_correct_answer,
        bonus_question_evaluated
    `,
    [
      params.name,
      params.date,
      params.bonus_question,
      params.bonus_question_help,
      params.bonus_question_type,
      params.bonus_question_options,
      params.bonus_question_correct_answer,
    ],
  );
  return result.rows[0];
}
