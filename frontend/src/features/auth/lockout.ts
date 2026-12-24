export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;
export const CODE_MINUTES = 5;
export const RESEND_SECONDS = 60;

/** Mã đặt lại mật khẩu gửi lại được sau 60 giây (FR-SYS-03). */
export const canResend = (expiresAt: Date, now: number) =>
  now >= expiresAt.getTime() - CODE_MINUTES * 60_000 + RESEND_SECONDS * 1000;

/** Đếm số lần sai liên tiếp của từng tài khoản: sai 5 lần thì khóa 15 phút (US-SYS-01, AC2). */
export function createLockout(now: () => number = Date.now) {
  const state = new Map<string, { fails: number; until: number }>();

  return {
    lockedUntil(account: string): Date | null {
      const s = state.get(account);
      if (!s || !s.until) return null;
      if (s.until <= now()) {
        state.delete(account);
        return null;
      }
      return new Date(s.until);
    },
    fail(account: string): { attemptsLeft: number; until: Date | null } {
      const fails = (state.get(account)?.fails ?? 0) + 1;
      const until = fails >= MAX_ATTEMPTS ? now() + LOCK_MINUTES * 60_000 : 0;
      state.set(account, { fails, until });
      return { attemptsLeft: Math.max(0, MAX_ATTEMPTS - fails), until: until ? new Date(until) : null };
    },
    clear(account: string) {
      state.delete(account);
    },
  };
}
