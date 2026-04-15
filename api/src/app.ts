import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { healthRouter } from './routes/health';
import { matchDaysRouter } from './routes/matchDays.routes';
import { teamsRouter } from './routes/teams.routes';
import { usersRouter } from './routes/users.routes';
import { swaggerSpec } from './config/swagger';
import { tipMatchScoresRouter } from './routes/tipMatchScores.routes';
import { meRouter } from './routes/me.router';
import { tipBonusRouter } from './routes/tipBonus.routes';
import { rankingsRouter } from './routes/rankings.routes';
import { minileaguesRouter } from './routes/minileagues.routes';
import { evaluationRoutes } from './routes/evaluation.routes';
import { adminTeamsRouter } from './routes/admin/teams.routes';
import { adminMatchDaysRouter } from './routes/admin/matchDays.routes';
import { adminMatchesRouter } from './routes/admin/matches.routes';
import { adminTournamentSettingsRouter } from './routes/admin/tournamentSettings.routes';
import { adminUsersRouter } from './routes/admin/users.routes';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Hockey 2026 API Documentation',
}));

// Public / player-authenticated routes
app.use('/api/health', healthRouter);
app.use('/api/match-days', matchDaysRouter);
app.use('/api/teams', teamsRouter);
app.use('/api/users', usersRouter);
app.use('/api/tip-match-scores', tipMatchScoresRouter);
app.use('/api/me', meRouter);
app.use('/api/tip-bonus', tipBonusRouter);
app.use('/api/rankings', rankingsRouter);
app.use('/api/minileagues', minileaguesRouter);

// Admin-guarded routes (Porta JWT + ADMIN_EMAILS allowlist)
app.use('/api/admin/teams', adminTeamsRouter);
app.use('/api/admin/match-days', adminMatchDaysRouter);
app.use('/api/admin/matches', adminMatchesRouter);
app.use('/api/admin/tournament-settings', adminTournamentSettingsRouter);
app.use('/api/admin/users', adminUsersRouter);
app.use('/api/evaluation', evaluationRoutes);

export default app;
