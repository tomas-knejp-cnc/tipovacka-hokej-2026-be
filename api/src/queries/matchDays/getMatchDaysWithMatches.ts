import { DatabaseService } from '../../db/db';
import { MatchDayWithMatches } from '../../types/queries/matchDays/matchDayWithMatches';

/**
 * Fetch every match day with its matches grouped by match.group_code.
 * Returns one row per match day; matches are embedded as a jsonb object
 * keyed by group_code.
 */
export async function getMatchDaysWithMatches(): Promise<MatchDayWithMatches[]> {
  const db = new DatabaseService();
  const query = `
    WITH grouped_matches AS (
      SELECT
        m.match_day_id,
        m.group_code,
        json_agg(
          json_build_object(
            'match_id', m.id,
            'match_group', m.group_code,
            'starts_at', m.starts_at,
            'regulation_score_a', m.regulation_score_a,
            'regulation_score_b', m.regulation_score_b,
            'evaluated', m.evaluated,
            'team_a', json_build_object(
              'id', ta.id,
              'name', ta.name,
              'flag_code', ta.flag_code
            ),
            'team_b', json_build_object(
              'id', tb.id,
              'name', tb.name,
              'flag_code', tb.flag_code
            )
          ) ORDER BY m.starts_at ASC
        ) AS matches
      FROM matches AS m
      JOIN teams AS ta ON ta.id = m.team_a_id
      JOIN teams AS tb ON tb.id = m.team_b_id
      GROUP BY m.match_day_id, m.group_code
    )
    SELECT
      md.id   AS match_day_id,
      md.name AS match_day_name,
      md.date AS match_day_date,
      md.bonus_question,
      md.bonus_question_help,
      md.bonus_question_type,
      md.bonus_question_options,
      md.bonus_question_correct_answer,
      md.bonus_question_evaluated,
      (
        SELECT json_object_agg(gm.group_code, gm.matches)
        FROM grouped_matches gm
        WHERE gm.match_day_id = md.id
      ) AS grouped_matches
    FROM match_days AS md
    ORDER BY md.date, md.id
  `;
  try {
    const result = await db.query<MatchDayWithMatches>(query);
    return result.rows;
  } catch (error) {
    console.error('Error fetching match days with matches:', error);
    throw new Error('Failed to fetch match days with matches');
  }
}
