export type Role = 'owner' | 'manager' | 'staff';

export const ROLE_NAMES: Record<Role, string> = {
  owner: 'Chủ',
  manager: 'Quản lý',
  staff: 'Nhân viên',
};

/** Nơi làm việc: cửa hàng có quầy thu ngân, kho tổng chỉ gửi đơn website (D-065). */
export type Place = { id: string; name: string; short: string; kind: 'store' | 'warehouse' };

export type User = {
  id: string;
  name: string;
  /** Một người có thể có nhiều vai trò, quyền là phần gộp (Q3). */
  roles: Role[];
  /** Nơi được xem, nơi chính đứng đầu. Chủ có mọi nơi. */
  places: Place[];
  /** Lần đầu đăng nhập: phải đặt mật khẩu của riêng mình. */
  mustSetUp?: boolean;
};

export type SignInResult =
  | { ok: true; user: User }
  | { ok: false; reason: 'wrong'; attemptsLeft: number }
  | { ok: false; reason: 'locked'; until: Date }
  | { ok: false; reason: 'disabled' };

export type ResetResult = { ok: true; user: User } | { ok: false; reason: 'wrong-code' | 'expired' };

/** Việc màn đăng nhập cần từ server. Có hai bản: gọi API (`api-service.ts`) và dữ liệu giả (`src/mocks`). */
export type AuthService = {
  /** Người của phiên còn lưu ở máy, null khi phải đăng nhập. */
  restore(): Promise<User | null>;
  signIn(account: string, password: string): Promise<SignInResult>;
  /** Luôn báo đã gửi, kể cả khi email chưa đăng ký, để không lộ ai có tài khoản. */
  requestCode(email: string): Promise<{ expiresAt: Date }>;
  resetPassword(email: string, code: string, password: string): Promise<ResetResult>;
  changePassword(current: string, next: string): Promise<User>;
  signOut(): void;
  /** Báo khi server không nhận phiên nữa. Trả về hàm để thôi nghe. */
  onExpired(tell: () => void): () => void;
};
