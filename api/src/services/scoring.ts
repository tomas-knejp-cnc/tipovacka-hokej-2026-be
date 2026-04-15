/**
 * Pure scoring functions for the 2026 rules.
 *
 * These are intentionally decoupled from the evaluation service and the
 * database — they take plain values and return point totals, nothing else.
 * This keeps the rules testable in isolation and makes edge cases explicit.
 *
 * Rule sources: project_2026_scoring_rules memory + /pravidla page (to be
 * rewritten in Phase 5). If the rules change, update THIS file and the tests
 * first, then wire the new behaviour into callers.
 */

export interface Score {
  a: number;
  b: number;
}

/**
 * Points awarded for a match tip under the 2026 rules.
 *
 * Uses regulation-time score only (po základní hrací době). Callers must pass
 * `matches.regulation_score_a/b`, never a final/OT score.
 *
 *   - Exact regulation score:       10 points
 *   - Correct winner, not exact:    clamp(10 - L1, 1, 9), where L1 = |ΔA| + |ΔB|
 *   - Wrong winner (or draw vs. not-draw): 0 points
 *
 * Worked example from the spec: actual 5:3, tip 2:1
 *   L1 = |5-2| + |3-1| = 5
 *   Points = max(1, 10 - 5) = 5
 */
export function calculateMatchPoints(tip: Score, result: Score): number {
  const tipWinner = Math.sign(tip.a - tip.b);
  const resultWinner = Math.sign(result.a - result.b);
  if (tipWinner !== resultWinner) return 0;

  const l1 = Math.abs(tip.a - result.a) + Math.abs(tip.b - result.b);
  if (l1 === 0) return 10;
  return Math.max(1, 10 - l1);
}

/**
 * Points awarded for a bonus question under the 2026 rules.
 *
 *   - Correct answer: 1 point
 *   - Wrong answer, missing user answer, or missing correct answer: 0 points
 *
 * Comparison is strict string equality. Admin and player UIs are responsible
 * for submitting canonical values (e.g. 'yes'/'no' or 'A'/'B'/'C'/'D').
 */
export function calculateBonusPoints(
  userAnswer: string | null | undefined,
  correctAnswer: string | null | undefined,
): number {
  if (!userAnswer || !correctAnswer) return 0;
  return userAnswer === correctAnswer ? 1 : 0;
}

/**
 * Points awarded for the tournament-winner tip under the 2026 rules.
 *
 *   - Correct team: 20 points
 *   - Anything else (wrong team, no pick, no correct answer set): 0 points
 */
export function calculateTournamentWinnerPoints(
  userTeamId: number | null | undefined,
  correctTeamId: number | null | undefined,
): number {
  if (!userTeamId || !correctTeamId) return 0;
  return userTeamId === correctTeamId ? 20 : 0;
}
