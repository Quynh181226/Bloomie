import { ApiError, reasonOf } from '../../lib/api.ts';
import type { Place, Role } from '../auth/types.ts';
import { cleanAccount } from '../auth/validation.ts';
import { plain } from '../products/rules.ts';
import { parseDate } from '../settings/rules.ts';
import type { Employee, NewEmployee, StaffDraft } from './types.ts';

export type StaffTab = 'all' | Role;
export type StaffStatus = 'working' | 'left' | 'all';
export type StaffGroup = { title: string; note: string; people: Employee[] };

const withRole = (people: Employee[], role: Role) => people.filter((e) => e.role === role);

export const staffTabs = (people: Employee[]): { value: StaffTab; label: string }[] => [
  { value: 'all', label: `Tất cả (${people.length})` },
  { value: 'owner', label: `Chủ (${withRole(people, 'owner').length})` },
  { value: 'manager', label: `Quản lý (${withRole(people, 'manager').length})` },
  { value: 'staff', label: `Nhân viên (${withRole(people, 'staff').length})` },
];

/** Tìm theo tên (bỏ dấu), mã nhân viên hoặc số điện thoại. */
export function filterStaff(people: Employee[], text: string, status: StaffStatus) {
  const wanted = plain(text);
  const digits = cleanAccount(text);
  return people.filter(
    (e) =>
      (status === 'all' || e.working === (status === 'working')) &&
      (!wanted || plain(e.name).includes(wanted) || plain(e.code).includes(wanted) || e.phone.includes(digits)),
  );
}

/** Chia theo chức vụ (D-079), nhân viên chia tiếp theo từng nơi, thứ tự nơi theo `places`. */
export function staffGroups(people: Employee[], places: Place[]): StaffGroup[] {
  const managers = withRole(people, 'manager');
  const staff = withRole(people, 'staff');
  const order = new Map([...places, ...staff.map((e) => e.place)].map((p) => [p.id, p]));
  const onePerPlace = managers.length > 1 && new Set(managers.map((e) => e.place.id)).size === managers.length;
  return [
    { title: 'Chủ cửa hàng', people: withRole(people, 'owner') },
    { title: 'Quản lý', people: managers, more: onePerPlace ? ', mỗi nơi một người' : '' },
    ...[...order.values()].map(({ id, name }) => ({
      title: `Nhân viên ${name.replace(/^(Cửa|Kho) /, (word) => word.toLowerCase())}`,
      people: staff.filter((e) => e.place.id === id),
    })),
  ]
    .filter((group) => group.people.length)
    .map(({ title, people: list, ...rest }) => ({
      title,
      people: list,
      note: `${list.length} người${'more' in rest ? rest.more : ''}`,
    }));
}

/** Quản lý chỉ sửa Nhân viên ở nơi mình (DOC-16 dòng 2, 6). Server chỉ gửi người ở nơi được xem và vẫn kiểm lại. */
export const canEditStaff = (viewer: Role[], { role, working }: Employee) =>
  working && (viewer.includes('owner') || (viewer.includes('manager') && role === 'staff'));

export type StaffErrors = Partial<Record<keyof StaffDraft, string>>;

/** `self` là mã hồ sơ đang sửa. Server vẫn kiểm trùng, vì Quản lý không thấy người ở nơi khác. */
export function checkStaff(draft: StaffDraft, people: Employee[], self?: string): StaffErrors {
  const errors: StaffErrors = {};
  const phone = cleanAccount(draft.phone);
  const email = cleanAccount(draft.email);
  const usedBy = (same: (e: Employee) => boolean) => {
    const other = people.find((e) => e.id !== self && same(e));
    return other && `${other.name} (${other.code})`;
  };
  const phoneUser = usedBy((e) => e.phone === phone);
  const emailUser = usedBy((e) => e.email === email);

  if (!draft.name.trim()) errors.name = 'Nhập họ tên';
  if (!/^0\d{9}$/.test(phone)) errors.phone = phone ? 'Số điện thoại gồm 10 số, bắt đầu bằng 0' : 'Nhập số điện thoại';
  else if (phoneUser) errors.phone = `${phoneUser} đang dùng số này`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = email ? 'Email chưa đúng, ví dụ ten@gmail.com' : 'Nhập email';
  else if (emailUser) errors.email = `${emailUser} đang dùng email này`;
  if (!draft.placeId) errors.placeId = 'Chọn nơi làm';
  if (!draft.employment) errors.employment = 'Chọn loại hình';
  if (!parseDate(draft.startDate)) errors.startDate = 'Nhập ngày có thật, ví dụ 28/12/2026';
  if (!draft.role) errors.role = 'Chọn chức vụ';
  return errors;
}

/** Chỉ gọi khi `checkStaff` không còn lỗi. */
export const toNewEmployee = (draft: StaffDraft): NewEmployee => ({
  name: draft.name.trim(),
  phone: cleanAccount(draft.phone),
  email: cleanAccount(draft.email),
  placeId: draft.placeId!,
  employment: draft.employment!,
  startDate: parseDate(draft.startDate)!,
  role: draft.role!,
});

export type Refusal = { field?: 'phone' | 'email'; message: string };

/** Lý do server không nhận, và ô cần sửa nếu có. */
export function refusalOf(error: unknown): Refusal {
  const code = error instanceof ApiError ? error.code : '';
  const field = code.startsWith('PHONE_') ? 'phone' : code.startsWith('EMAIL_') ? 'email' : undefined;
  return { ...(field && { field }), message: reasonOf(error) };
}
