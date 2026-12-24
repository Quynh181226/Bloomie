import { CODE_MINUTES, createLockout } from '@/features/auth/lockout';
import type { AuthService, User } from '@/features/auth/types';

import { DEMO_ACCOUNTS, DEMO_CODE, DEMO_PASSWORD } from './accounts';

const wait = () => new Promise((done) => setTimeout(done, 350));
const lockout = createLockout();
const passwords = new Map(DEMO_ACCOUNTS.map((a) => [a.user.id, DEMO_PASSWORD]));
const users = new Map(DEMO_ACCOUNTS.map((a) => [a.user.id, a.user]));
const codes = new Map<string, number>();

const find = (account: string) => DEMO_ACCOUNTS.find((a) => a.phone === account || a.email === account);
const findByEmail = (email: string) => DEMO_ACCOUNTS.find((a) => a.email === email);

/** Người vừa đăng nhập, để đổi mật khẩu đúng người. */
let current: User | null = null;
export const mockUser = () => current;
const enter = (id: string) => (current = users.get(id)!);

function setPassword(id: string, password: string) {
  passwords.set(id, password);
  users.set(id, { ...users.get(id)!, mustSetUp: false });
  return enter(id);
}

export const mockAuthService: AuthService = {
  restore: async () => null,

  async signIn(account, password) {
    await wait();
    const found = find(account);
    // Gộp theo tài khoản để sai bằng số điện thoại rồi đổi sang email vẫn tính chung.
    const key = found?.user.id ?? account;
    const locked = lockout.lockedUntil(key);
    if (locked) return { ok: false, reason: 'locked', until: locked };
    if (found && passwords.get(found.user.id) === password) {
      lockout.clear(key);
      return { ok: true, user: enter(found.user.id) };
    }
    const r = lockout.fail(key);
    return r.until
      ? { ok: false, reason: 'locked', until: r.until }
      : { ok: false, reason: 'wrong', attemptsLeft: r.attemptsLeft };
  },

  async requestCode(email) {
    await wait();
    const expiresAt = Date.now() + CODE_MINUTES * 60_000;
    codes.set(email, expiresAt);
    return { expiresAt: new Date(expiresAt) };
  },

  async resetPassword(email, code, password) {
    await wait();
    const found = findByEmail(email);
    const expiresAt = codes.get(email);
    if (!expiresAt || expiresAt <= Date.now()) return { ok: false, reason: 'expired' };
    if (!found || code !== DEMO_CODE) return { ok: false, reason: 'wrong-code' };
    codes.delete(email);
    lockout.clear(found.user.id);
    return { ok: true, user: setPassword(found.user.id, password) };
  },

  async changePassword(_, password) {
    await wait();
    return setPassword(current!.id, password);
  },

  signOut() {
    current = null;
  },

  onExpired: () => () => {},
};
