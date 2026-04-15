import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface JwtPayload {
  sub: string;
  email: string;
}

/**
 * Admin guard: validates a Porta-issued JWT and requires the caller's email
 * to appear in the ADMIN_EMAILS allowlist.
 *
 * Usage:
 *   router.post('/api/admin/teams', adminGuard, handler)
 *
 * Replaces the old fixed-password `evaluationGuard`. All admin write and
 * evaluation endpoints should use this middleware.
 *
 * SECURITY NOTE — JWT signature verification
 * ------------------------------------------
 * This middleware calls `jwt.decode(token)` rather than `jwt.verify(token, ...)`,
 * matching the behaviour of `authenticateToken`. That means signatures are NOT
 * checked — anyone who can craft a JSON payload with an allowlisted email can
 * pass this guard. The same gap exists for every authenticated player-facing
 * endpoint.
 *
 * Fixing this requires verifying against Porta's JWKS (issuer, audience, exp,
 * and signature) in BOTH middlewares, and is tracked as security-hardening
 * work separate from the 2026 rewrite scope.
 */
export const adminGuard = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  let decoded: JwtPayload;
  try {
    decoded = jwt.decode(token) as JwtPayload;
    if (!decoded || !decoded.email) {
      return res.status(403).json({ error: 'Invalid token format' });
    }
  } catch {
    return res.status(403).json({ error: 'Invalid token' });
  }

  const allowlist = parseAdminEmails(process.env.ADMIN_EMAILS);
  if (!allowlist.includes(decoded.email.toLowerCase())) {
    return res.status(403).json({ error: 'Not an admin' });
  }

  req.user = decoded;
  next();
};

/**
 * Parse the comma-separated ADMIN_EMAILS env var into a lowercased, trimmed,
 * non-empty list. Exported for tests.
 */
export function parseAdminEmails(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
}
