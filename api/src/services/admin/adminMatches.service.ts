import { listAllMatches, AdminMatch } from '../../queries/admin/matches/listAllMatches';
import { createMatch, CreateMatchParams, MatchReferenceError } from '../../queries/admin/matches/createMatch';
import { updateMatch, UpdateMatchParams } from '../../queries/admin/matches/updateMatch';
import { setMatchResult } from '../../queries/admin/matches/setMatchResult';
import { deleteMatch } from '../../queries/admin/matches/deleteMatch';

export { MatchReferenceError, AdminMatch };

export class AdminMatchesService {
  list(): Promise<AdminMatch[]> {
    return listAllMatches();
  }
  create(params: CreateMatchParams): Promise<AdminMatch> {
    return createMatch(params);
  }
  update(id: number, params: UpdateMatchParams): Promise<AdminMatch | null> {
    return updateMatch(id, params);
  }
  setResult(id: number, regA: number, regB: number): Promise<AdminMatch | null> {
    return setMatchResult(id, regA, regB);
  }
  delete(id: number): Promise<boolean> {
    return deleteMatch(id);
  }
}
