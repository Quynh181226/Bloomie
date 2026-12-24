import { type Api, ApiError, type TokenPair } from '../../lib/api.ts';
import type { AuthService, Place, Role, User } from './types.ts';

export type ServerPlace = { id: string; name: string; kind: 'STORE' | 'WAREHOUSE' };
type Me = {
  id: string;
  name: string | null;
  phone: string;
  roles: { role: 'OWNER' | 'MANAGER' | 'STAFF' }[];
  places: ServerPlace[];
  mustSetPassword: boolean;
};

const ROLES: Role[] = ['owner', 'manager', 'staff'];

export const toPlace = ({ id, name, kind }: ServerPlace): Place => ({
  id,
  name,
  short: kind === 'WAREHOUSE' ? 'Kho' : name.replace(/^Cửa hàng /, 'CH '),
  kind: kind === 'WAREHOUSE' ? 'warehouse' : 'store',
});

const toUser = ({ id, name, phone, roles, places, mustSetPassword }: Me): User => ({
  id,
  name: name ?? phone,
  roles: ROLES.filter((role) => roles.some((r) => r.role.toLowerCase() === role)),
  places: places.map(toPlace),
  mustSetUp: mustSetPassword,
});

/** Đăng nhập với identity-service (T033). */
export function createAuthService(api: Api, client: 'ADMIN_WEB' | 'STAFF_APP'): AuthService {
  const me = async () => toUser(await api.call<Me>('GET', 'identity/v1/me'));

  async function enter(pair: TokenPair) {
    api.open(pair);
    try {
      return await me();
    } catch (e) {
      api.close();
      throw e;
    }
  }

  return {
    async restore() {
      if (!api.hasSession()) return null;
      try {
        const user = await me();
        if (!user.mustSetUp) return user;
        // Đổi mật khẩu cần mật khẩu tạm, mà tải lại trang thì app không còn giữ: đăng nhập lại từ đầu.
        api.close();
        return null;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },

    async signIn(login, password) {
      try {
        const pair = await api.send<TokenPair>('POST', 'identity/v1/auth/login', { body: { login, password, client } });
        return { ok: true, user: await enter(pair) };
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;
        if (e.code === 'WRONG_CREDENTIALS')
          return { ok: false, reason: 'wrong', attemptsLeft: Number(e.body.attemptsLeft) };
        if (e.code === 'ACCOUNT_LOCKED')
          return { ok: false, reason: 'locked', until: new Date(String(e.body.lockedUntil)) };
        if (e.code === 'ACCOUNT_DISABLED') return { ok: false, reason: 'disabled' };
        throw e;
      }
    },

    async requestCode(email) {
      const { expiresIn } = await api.send<{ expiresIn: number }>('POST', 'identity/v1/auth/password/forgot', {
        body: { email },
      });
      return { expiresAt: new Date(Date.now() + expiresIn * 1000) };
    },

    async resetPassword(email, code, newPassword) {
      try {
        const pair = await api.send<TokenPair>('POST', 'identity/v1/auth/password/reset', {
          body: { email, code, newPassword, client },
        });
        return { ok: true, user: await enter(pair) };
      } catch (e) {
        // Server không nói rõ sai, hết hạn hay đã dùng, để người đoán mò không biết thêm gì.
        if (e instanceof ApiError && e.code === 'CODE_INVALID') return { ok: false, reason: 'wrong-code' };
        throw e;
      }
    },

    async changePassword(currentPassword, newPassword) {
      return enter(
        await api.call<TokenPair>('PUT', 'identity/v1/me/password', { body: { currentPassword, newPassword, client } }),
      );
    },

    signOut() {
      api.close();
    },

    onExpired: api.onExpired,
  };
}
