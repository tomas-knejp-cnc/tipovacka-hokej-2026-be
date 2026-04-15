import { CreateMinileagueRequest, CreateMinileagueResponse } from '../types/routes/createMinileague';
import { createMinileague } from '../queries/minileagues/createMinileague';
import { findUnusedMinileagueJoinCode } from '../queries/minileagues/findUnusedMinileagueJoinCode';
import { DatabaseService } from '../db/db';
import { joinMinileague, JoinMinileagueResult } from '../queries/minileagues/joinMinileague';
import { kickParticipant, KickParticipantResult } from '../queries/minileagues/kickParticipant';
import { leaveMinileague, LeaveMinileagueResult } from '../queries/minileagues/leaveMinileague';
import { deleteMinileague, DeleteMinileagueResult } from '../queries/minileagues/deleteMinileague';
import {
  updateMinileague,
  UpdateMinileagueResult,
  UpdateMinileagueParams,
} from '../queries/minileagues/updateMinileague';
import {
  generateRandomJoinCode,
  GenerateRandomJoinCodeResult,
} from '../queries/minileagues/generateRandomJoinCode';

export class MinileaguesService {
  private db: DatabaseService;

  constructor() {
    this.db = new DatabaseService();
  }

  private async getUserIdByEmail(email: string): Promise<number | null> {
    const result = await this.db.query<{ id: number }>(
      'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
      [email],
    );
    return result.rows[0]?.id ?? null;
  }

  async createMinileague(params: CreateMinileagueRequest, userEmail: string): Promise<CreateMinileagueResponse> {
    const userId = await this.getUserIdByEmail(userEmail);
    if (userId === null) throw new Error('User not found');

    const inviteCode = await findUnusedMinileagueJoinCode(params.name);
    return createMinileague(params.name, inviteCode, userId);
  }

  async joinMinileague(inviteCode: string, userEmail: string): Promise<JoinMinileagueResult> {
    const userId = await this.getUserIdByEmail(userEmail);
    if (userId === null) return JoinMinileagueResult.INVALID_CODE;
    return joinMinileague(inviteCode, userId);
  }

  async kickParticipant(
    minileagueId: number,
    ownerEmail: string,
    participantUsername: string,
  ): Promise<KickParticipantResult> {
    const ownerId = await this.getUserIdByEmail(ownerEmail);
    if (ownerId === null) return KickParticipantResult.NOT_OWNER;
    return kickParticipant(minileagueId, ownerId, participantUsername);
  }

  async leaveMinileague(minileagueId: number, userEmail: string): Promise<LeaveMinileagueResult> {
    const userId = await this.getUserIdByEmail(userEmail);
    if (userId === null) return LeaveMinileagueResult.NOT_PARTICIPANT;
    return leaveMinileague(minileagueId, userId);
  }

  async deleteMinileague(minileagueId: number, userEmail: string): Promise<DeleteMinileagueResult> {
    const userId = await this.getUserIdByEmail(userEmail);
    if (userId === null) return DeleteMinileagueResult.NOT_OWNER;
    return deleteMinileague(minileagueId, userId);
  }

  async updateMinileague(
    minileagueId: number,
    userEmail: string,
    params: UpdateMinileagueParams,
  ): Promise<UpdateMinileagueResult> {
    const userId = await this.getUserIdByEmail(userEmail);
    if (userId === null) return UpdateMinileagueResult.NOT_OWNER;
    return updateMinileague(minileagueId, userId, params);
  }

  async regenerateJoinCode(
    minileagueId: number,
    userEmail: string,
  ): Promise<{ result: GenerateRandomJoinCodeResult; joinCode?: string }> {
    const userId = await this.getUserIdByEmail(userEmail);
    if (userId === null) return { result: GenerateRandomJoinCodeResult.NOT_OWNER };
    return generateRandomJoinCode(minileagueId, userId);
  }
}
