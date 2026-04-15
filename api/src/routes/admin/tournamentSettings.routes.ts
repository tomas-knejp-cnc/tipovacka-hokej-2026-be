import { Router, Request, Response } from 'express';
import { adminGuard } from '../../middlewares/admin.middleware';
import {
  TournamentSettingsService,
  TournamentSettingsTeamNotFoundError,
} from '../../services/admin/tournamentSettings.service';

const router = Router();
const service = new TournamentSettingsService();

function validateIsoOrNull(value: unknown, name: string): { ok: true; v: string | null } | { ok: false; error: string } {
  if (value === null) return { ok: true, v: null };
  if (typeof value === 'string' && value.length > 0 && !Number.isNaN(Date.parse(value))) {
    return { ok: true, v: value };
  }
  return { ok: false, error: `${name} must be an ISO timestamp string or null` };
}

function validatePositiveIntOrNull(value: unknown, name: string): { ok: true; v: number | null } | { ok: false; error: string } {
  if (value === null) return { ok: true, v: null };
  if (Number.isInteger(value) && (value as number) > 0) return { ok: true, v: value as number };
  if (typeof value === 'string') {
    const n = Number.parseInt(value, 10);
    if (!Number.isNaN(n) && n > 0) return { ok: true, v: n };
  }
  return { ok: false, error: `${name} must be a positive integer or null` };
}

router.get('/', adminGuard, async (_req: Request, res: Response) => {
  try {
    res.json(await service.get());
  } catch (error) {
    console.error('Error getting tournament settings:', error);
    res.status(500).json({ error: 'Failed to get tournament settings' });
  }
});

router.put('/', adminGuard, async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const update: any = {};

  if (body.tournament_start_at !== undefined) {
    const v = validateIsoOrNull(body.tournament_start_at, 'tournament_start_at');
    if (!v.ok) return res.status(400).json({ error: v.error });
    update.tournament_start_at = v.v;
  }
  if (body.tournament_winner_lockout_at !== undefined) {
    const v = validateIsoOrNull(body.tournament_winner_lockout_at, 'tournament_winner_lockout_at');
    if (!v.ok) return res.status(400).json({ error: v.error });
    update.tournament_winner_lockout_at = v.v;
  }
  if (body.tournament_winner_team_id !== undefined) {
    const v = validatePositiveIntOrNull(body.tournament_winner_team_id, 'tournament_winner_team_id');
    if (!v.ok) return res.status(400).json({ error: v.error });
    update.tournament_winner_team_id = v.v;
  }

  try {
    const settings = await service.update(update);
    res.json(settings);
  } catch (error) {
    if (error instanceof TournamentSettingsTeamNotFoundError) {
      return res.status(400).json({ error: error.message });
    }
    console.error('Error updating tournament settings:', error);
    res.status(500).json({ error: 'Failed to update tournament settings' });
  }
});

export const adminTournamentSettingsRouter = router;
