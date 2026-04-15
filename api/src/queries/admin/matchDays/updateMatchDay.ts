import { DatabaseService } from '../../../db/db';
import { AdminMatchDay } from './listAllMatchDays';

export interface UpdateMatchDayParams {
  name?: string;
  date?: string;
  bonus_question?: string | null;
  bonus_question_help?: string | null;
  bonus_question_type?: 'yes_no' | 'abcd' | null;
  bonus_question_options?: string[] | null;
  bonus_question_correct_answer?: string | null;
}

const ALLOWED_FIELDS: (keyof UpdateMatchDayParams)[] = [
  'name',
  'date',
  'bonus_question',
  'bonus_question_help',
  'bonus_question_type',
  'bonus_question_options',
  'bonus_question_correct_answer',
];

export async function updateMatchDay(id: number, params: UpdateMatchDayParams): Promise<AdminMatchDay | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  let p = 1;

  for (const key of ALLOWED_FIELDS) {
    if (params[key] !== undefined) {
      fields.push(`${key} = $${p++}`);
      values.push(params[key]);
    }
  }

  const db = new DatabaseService();

  if (fields.length === 0) {
    const existing = await db.query<AdminMatchDay>(
      `SELECT id, name, date, bonus_question, bonus_question_help, bonus_question_type,
              bonus_question_options, bonus_question_correct_answer, bonus_question_evaluated
       FROM match_days WHERE id = $1`,
      [id],
    );
    return existing.rows[0] ?? null;
  }

  values.push(id);
  const result = await db.query<AdminMatchDay>(
    `
      UPDATE match_days SET ${fields.join(', ')} WHERE id = $${p}
      RETURNING id, name, date, bonus_question, bonus_question_help, bonus_question_type,
                bonus_question_options, bonus_question_correct_answer, bonus_question_evaluated
    `,
    values,
  );
  return result.rows[0] ?? null;
}
