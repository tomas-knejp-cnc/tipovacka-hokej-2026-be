import { listAllUsers, AdminUser } from '../../queries/admin/users/listAllUsers';
import { setUserTag } from '../../queries/admin/users/setUserTag';
import { setUserBanned } from '../../queries/admin/users/setUserBanned';

export { AdminUser };

export class AdminUsersService {
  list(): Promise<AdminUser[]> {
    return listAllUsers();
  }
  setTag(id: number, tag: 'vip' | 'isport' | null): Promise<boolean> {
    return setUserTag(id, tag);
  }
  ban(id: number): Promise<boolean> {
    return setUserBanned(id, new Date().toISOString());
  }
  unban(id: number): Promise<boolean> {
    return setUserBanned(id, null);
  }
}
