import type { Place, Role } from '../auth/types.ts';

export type Employment = 'full' | 'part';
export const EMPLOYMENT_NAMES: Record<Employment, string> = { full: 'Toàn thời gian', part: 'Bán thời gian' };

/** Hồ sơ nhân viên. Không có mức lương: chỉ Chủ xem ở trang Lương (D-070). Ngày ghi dạng "2026-12-28". */
export type Employee = {
  id: string;
  /** Tài khoản đăng nhập của người này. */
  userId: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  employment: Employment;
  startDate: string;
  endDate: string | null;
  working: boolean;
  /** Nơi làm chính. */
  place: Place;
  /** Vai trò cao nhất đang giữ. */
  role: Role;
  /** Giữ hơn một vai trò hoặc làm nhiều nơi: chỉ đổi được ở Cài đặt, Vai trò (W-99). */
  severalRoles: boolean;
};

/** Nội dung đang gõ trong hộp thêm, sửa. Ngày ghi dạng "28/12/2026". */
export type StaffDraft = {
  name: string;
  phone: string;
  email: string;
  placeId: string | null;
  employment: Employment | null;
  startDate: string;
  role: Role | null;
};

export type NewEmployee = {
  name: string;
  phone: string;
  email: string;
  placeId: string;
  employment: Employment;
  startDate: string;
  role: Role;
};
export type EmployeeChange = Omit<NewEmployee, 'startDate'>;

/** Mã PIN và mật khẩu tạm chỉ trả về một lần. */
export type Added = { employee: Employee; pin: string; password: string };

/** Server từ chối thì các hàm này ném ApiError, xem `refusalOf`. */
export type StaffService = {
  load(): Promise<Employee[]>;
  add(employee: NewEmployee): Promise<Added>;
  change(id: string, change: EmployeeChange): Promise<void>;
  /** Trả false khi đã cho nghỉ nhưng chưa gỡ được các ca sau ngày nghỉ. */
  leave(person: Employee, lastDay: string): Promise<boolean>;
  /** Trả mã PIN mới. */
  newPin(id: string): Promise<string>;
  /** Trả mật khẩu tạm. */
  resetPassword(id: string): Promise<string>;
};
