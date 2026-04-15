/**
 * Evaluation service — orchestrates the admin-triggered flows that turn
 * admin-entered results into user points. All scoring math lives in
 * ./scoring.ts; this module just fetches inputs, calls the pure functions,
 * and writes the results.
 *
 * Flow per endpoint (see routes/evaluation.routes.ts):
 *   POST /api/evaluation/match/:id            → evaluateMatchTips
 *   POST /api/evaluation/bonus/:id            → evaluateBonusTips
 *   POST /api/evaluation/tournament-winner    → evaluateTournamentWinner
 *   POST /api/evaluation/users                → evaluateAllUsersPoints
 *
 * Idempotent: re-running any of these against the same inputs overwrites
 * points rather than accumulating (see updateMatchTips / updateBonusTips /
 * evaluateTournamentWinnerForAllUsers — all use SET, never += ).
 */

import { getMatchRegulationResult } from '../queries/evaluation/getMatchResults';
import { getMatchTips } from '../queries/evaluation/getMatchTips';
import { updateMatchTips } from '../queries/evaluation/updateMatchTips';
import { markMatchAsEvaluated } from '../queries/evaluation/markMatchAsEvaluated';
import { getEvaluatedTipsWithUsers } from '../queries/evaluation/getEvaluatedTipsWithUsers';
import { updateUserPoints } from '../queries/evaluation/updateUserPoints';
import { getMatchDayBonusQuestion } from '../queries/evaluation/getMatchDayBonusQuestion';
import { getMatchDayBonusTips } from '../queries/evaluation/getMatchDayBonusTips';
import { updateBonusTips } from '../queries/evaluation/updateBonusTips';
import { markMatchDayBonusAsEvaluated } from '../queries/evaluation/markMatchDayBonusAsEvaluated';
import { getTournamentWinnerSetting } from '../queries/evaluation/getTournamentWinnerSetting';
import { evaluateTournamentWinnerForAllUsers } from '../queries/evaluation/evaluateTournamentWinnerForAllUsers';
import { calculateMatchPoints, calculateBonusPoints } from './scoring';

export class EvaluationService {
  /**
   * Evaluate every match tip for one match using the new scoring formula.
   * Requires the match to have a regulation score already entered.
   */
  async evaluateMatchTips(matchId: number): Promise<{
    matchId: number;
    tipsEvaluated: number;
    totalPointsAwarded: number;
  }> {
    const result = await getMatchRegulationResult(matchId);
    if (!result) {
      throw new Error(`Match ${matchId} not found or has no regulation score`);
    }

    const tips = await getMatchTips(matchId);
    const evaluated = tips.map(tip => ({
      tip_id: tip.tip_id,
      points: calculateMatchPoints(
        { a: tip.tip_a, b: tip.tip_b },
        { a: result.regulation_score_a, b: result.regulation_score_b },
      ),
    }));

    await updateMatchTips(evaluated);
    await markMatchAsEvaluated(matchId);

    const totalPoints = evaluated.reduce((sum, t) => sum + t.points, 0);
    return { matchId, tipsEvaluated: evaluated.length, totalPointsAwarded: totalPoints };
  }

  /**
   * Evaluate bonus-question tips for one match day.
   * Requires the match day's bonus_question_correct_answer to be set.
   */
  async evaluateBonusTips(matchDayId: number): Promise<{
    matchDayId: number;
    tipsEvaluated: number;
    totalPointsAwarded: number;
  }> {
    const question = await getMatchDayBonusQuestion(matchDayId);
    if (!question) {
      throw new Error(`Match day ${matchDayId} not found`);
    }
    if (!question.correct_answer) {
      throw new Error(`Match day ${matchDayId} has no bonus correct answer set`);
    }

    const tips = await getMatchDayBonusTips(matchDayId);
    const evaluated = tips.map(tip => ({
      tip_id: tip.tip_id,
      points: calculateBonusPoints(tip.answer, question.correct_answer),
    }));

    await updateBonusTips(evaluated);
    await markMatchDayBonusAsEvaluated(matchDayId);

    const totalPoints = evaluated.reduce((sum, t) => sum + t.points, 0);
    return { matchDayId, tipsEvaluated: evaluated.length, totalPointsAwarded: totalPoints };
  }

  /**
   * Evaluate the tournament-winner tip for every user at once. Reads the
   * correct team from tournament_settings; requires an admin to have set it.
   * Awards 20 points to users whose tournament_winner_team_id matches,
   * 0 to everyone else.
   */
  async evaluateTournamentWinner(): Promise<{
    usersEvaluated: number;
    correctCount: number;
    totalPointsAwarded: number;
  }> {
    const correctTeamId = await getTournamentWinnerSetting();
    if (!correctTeamId) {
      throw new Error('Tournament winner not set in tournament_settings');
    }
    const { users_evaluated, correct_count } = await evaluateTournamentWinnerForAllUsers(correctTeamId);
    return {
      usersEvaluated: users_evaluated,
      correctCount: correct_count,
      totalPointsAwarded: correct_count * 20,
    };
  }

  /**
   * Recompute and persist users.total_points for every user based on their
   * currently-evaluated match, bonus, and tournament-winner points.
   * Call this after any evaluation endpoint to keep the leaderboard fresh.
   */
  async evaluateAllUsersPoints(): Promise<{
    usersEvaluated: number;
    totalPointsAwarded: number;
  }> {
    const userPoints = await getEvaluatedTipsWithUsers();
    const updates = userPoints.map(u => ({ user_id: u.user_id, points: u.total_points }));
    await updateUserPoints(updates);
    const totalPoints = userPoints.reduce((sum, u) => sum + u.total_points, 0);
    return { usersEvaluated: userPoints.length, totalPointsAwarded: totalPoints };
  }
}
