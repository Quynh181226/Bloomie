import { createLockout, CODE_MINUTES } from '../features/auth/lockout.ts';
import type { CodeResult, Customer, CustomerService } from '../features/shop/types.ts';
import type { Saved } from '../lib/saved.ts';

/** DỮ LIỆU GIẢ để chạy thử. Email, số điện thoại, địa chỉ đều không có thật. */
export const CUSTOMER_PASSWORD = 'bloomie123';
export const CUSTOMER_CODE = '246810';
/** Sai mã 3 lần thì phải gửi mã mới. */
export const CODE_TRIES = 3;

/** `lock` là mật khẩu đã băm kèm muối. Trống là tài khoản mẫu, dùng CUSTOMER_PASSWORD. */
export type SavedCustomer = Customer & { lock?: { salt: string; hash: string } };

const HOME = { phone: '0934000512', province: 'Hà Nội' };
export const SAMPLE_CUSTOMERS: SavedCustomer[] = [
  {
    email: 'mailan@example.com',
    name: 'Mai Lan',
    phone: HOME.phone,
    addresses: [
      { ...HOME, id: 'a1', name: 'Mai Lan', ward: 'Thanh Xuân', street: '12 Nguyễn Trãi', isDefault: true },
      { ...HOME, id: 'a2', name: 'Mai Lan, công ty', ward: 'Cầu Giấy', street: 'Tầng 3, tòa nhà Mẫu', isDefault: false },
    ],
    favorites: ['dam-hai-day-satin', 'bong-tai-giot-nuoc', 'phan-nuoc-min-nhe'],
    size: 'M',
    shoe: '37',
    skin: 'Da nhạy cảm',
    news: false,
  },
];

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const hashOf = async (salt: string, password: string) =>
  hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + password))));
async function lockOf(password: string) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { salt, hash: await hashOf(salt, password) };
}

/** Server giả cho tài khoản khách: tài khoản nằm trong trình duyệt của người đang xem, không gửi email thật. */
export function createMockCustomers(accounts: Saved<SavedCustomer[]>, session: Saved<string>, delay = 0, now: () => number = Date.now): CustomerService {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const lockout = createLockout(now);
  const codes = new Map<string, { until: number; left: number }>();
  /** Người đang đăng ký, chưa thành tài khoản. Chỉ giữ trong bộ nhớ. */
  const waiting = new Map<string, { name: string; lock: SavedCustomer['lock'] }>();
  const find = (email: string) => accounts.get().find((a) => a.email === email);
  const change = (email: string, next: Partial<SavedCustomer>) =>
    accounts.set(accounts.get().map((a) => (a.email === email ? { ...a, ...next } : a)));

  const sendCode = (email: string) => {
    const until = now() + CODE_MINUTES * 60_000;
    codes.set(email, { until, left: CODE_TRIES });
    return { expiresAt: new Date(until) };
  };
  const check = (email: string, code: string, known: boolean): CodeResult => {
    const sent = codes.get(email);
    if (!sent || sent.until <= now() || sent.left === 0) return { ok: false, reason: 'expired' };
    if (known && code === CUSTOMER_CODE) return { ok: true };
    sent.left--;
    return sent.left ? { ok: false, reason: 'wrong', left: sent.left } : { ok: false, reason: 'expired' };
  };

  return {
    async signIn(email, password) {
      await wait();
      const until = lockout.lockedUntil(email);
      if (until) return { ok: false, until };
      const found = find(email);
      const right = found && (found.lock ? (await hashOf(found.lock.salt, password)) === found.lock.hash : password === CUSTOMER_PASSWORD);
      if (!right) return { ok: false, until: lockout.fail(email).until ?? undefined };
      lockout.clear(email);
      session.set(email);
      return { ok: true };
    },

    async startSignUp({ name, email, password }) {
      await wait();
      if (find(email)) return { taken: true };
      waiting.set(email, { name, lock: await lockOf(password) });
      return sendCode(email);
    },

    async finishSignUp(email, code) {
      await wait();
      const person = waiting.get(email);
      const result = check(email, code, !!person);
      if (!result.ok || !person) return result;
      codes.delete(email);
      waiting.delete(email);
      accounts.set([...accounts.get(), { email, ...person, phone: '', addresses: [], favorites: [], size: '', shoe: '', skin: '', news: false }]);
      session.set(email);
      return result;
    },

    async requestCode(email) {
      await wait();
      return sendCode(email);
    },

    async checkCode(email, code) {
      await wait();
      return check(email, code, !!find(email));
    },

    async resetPassword(email, code, password) {
      await wait();
      const result = check(email, code, !!find(email));
      if (!result.ok) return result;
      change(email, { lock: await lockOf(password) });
      codes.delete(email);
      lockout.clear(email);
      session.set(email);
      return result;
    },

    async save(email, next) {
      await wait();
      change(email, next);
    },

    async remove(email) {
      await wait();
      accounts.set(accounts.get().filter((a) => a.email !== email));
      if (session.get() === email) session.set('');
    },
  };
}
