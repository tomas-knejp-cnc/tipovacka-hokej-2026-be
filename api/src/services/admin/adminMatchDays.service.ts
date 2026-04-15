import { listAllMatchDays, AdminMatchDay } from '../../queries/admin/matchDays/listAllMatchDays';
import { createMatchDay, CreateMatchDayParams } from '../../queries/admin/matchDays/createMatchDay';
import { updateMatchDay, UpdateMatchDayParams } from '../../queries/admin/matchDays/updateMatchDay';
import { deleteMatchDay, MatchDayInUseError } from '../../queries/admin/matchDays/deleteMatchDay';

export { MatchDayInUseError, AdminMatchDay };

export class AdminMatchDaysService {
  list(): Promise<AdminMatchDay[]> {
    return listAllMatchDays();
  }
  create(params: CreateMatchDayParams): Promise<AdminMatchDay> {
    return createMatchDay(params);
  }
  update(id: number, params: UpdateMatchDayParams): Promise<AdminMatchDay | null> {
    return updateMatchDay(id, params);
  }
  delete(id: number): Promise<boolean> {
    return deleteMatchDay(id);
  }
}
