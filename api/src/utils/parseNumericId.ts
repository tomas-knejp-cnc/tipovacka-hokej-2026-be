/**
 * Parse a path/query string parameter into a positive integer id.
 * Returns null for missing, non-numeric, zero, or negative values so callers
 * can uniformly respond with 400.
 */
export function parseNumericId(raw: string | undefined): number | null {
  if (!raw) return null;
  const n = Number.parseInt(raw, 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
}
