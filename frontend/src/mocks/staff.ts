import type { Role, User } from '../features/auth/types.ts';
import type { Employee, Employment, StaffService } from '../features/staff/types.ts';
import { ApiError } from '../lib/api.ts';
import { PLACES } from './places.ts';

/** DỮ LIỆU GIẢ: tên theo khung W-70 trên Figma, số điện thoại và email đều không có thật. */
const PEOPLE: [name: string, place: number, role: Role, employment: Employment][] = [
  ['Lê Thị Hà', 0, 'owner', 'full'],
  ['Ngô Thanh Tùng', 0, 'manager', 'full'],
  ['Phạm Thảo Vy', 0, 'staff', 'full'],
  ['Trần Minh Anh', 0, 'staff', 'full'],
  ['Nguyễn Thu Hà', 0, 'staff', 'full'],
  ['Đỗ Quốc Bảo', 0, 'staff', 'full'],
  ['Lý Ngọc Mai', 0, 'staff', 'part'],
  ['Vũ Hoàng Long', 0, 'staff', 'part'],
  ['Bùi Khánh Linh', 0, 'staff', 'part'],
  ['Hoàng Gia Huy', 0, 'staff', 'part'],
  ['Đinh Thu Trang', 1, 'manager', 'full'],
  ['Mai Đức Anh', 1, 'staff', 'full'],
  ['Tạ Bích Ngọc', 1, 'staff', 'full'],
  ['Phan Gia Bảo', 1, 'staff', 'part'],
  ['Cao Thùy Linh', 1, 'staff', 'part'],
  ['Trịnh Văn Nam', 2, 'manager', 'full'],
  ['Hồ Khánh Vân', 2, 'staff', 'full'],
  ['Lương Minh Quân', 2, 'staff', 'full'],
  ['Dương Hà My', 2, 'staff', 'part'],
  ['Kiều Anh Thư', 2, 'staff', 'part'],
  ['Chu Đình Phúc', 3, 'manager', 'full'],
  ['Tô Văn Hậu', 3, 'staff', 'full'],
  ['La Thị Nhung', 3, 'staff', 'full'],
];
/** Ba người đầu là tài khoản thử trong `accounts.ts`. */
const EMAILS = ['ha', 'tung', 'vy'];
const code = (n: number) => `NV${String(n).padStart(3, '0')}`;

export const FIGMA_STAFF: Employee[] = PEOPLE.map(([name, place, role, employment], i) => ({
  id: `e${i + 1}`,
  userId: i < 3 ? `u${i + 1}` : `s${i + 1}`,
  code: code(i + 1),
  name,
  phone: i < 3 ? `090000000${i + 1}` : `09000001${String(i + 1).padStart(2, '0')}`,
  email: `${EMAILS[i] ?? code(i + 1).toLowerCase()}@bloomie.example`,
  employment,
  startDate: '2026-01-05',
  endDate: null,
  working: true,
  place: PLACES[place],
  role,
  severalRoles: false,
}));

const refuse = (status: number, code: string, detail: string) => new ApiError(status, { code, detail });
const random = (from: string, length: number) =>
  Array.from({ length }, () => from[Math.floor(Math.random() * from.length)]).join('');

type Viewer = Pick<User, 'id' | 'roles' | 'places'>;

/** Giữ trong bộ nhớ, tải lại trang là về ban đầu. Người mới thêm ở đây không đăng nhập thử được. */
export function createMockStaff(
  viewer: () => Viewer | null,
  delay = 0,
  clearShifts: (employeeId: string, lastDay: string) => void = () => {},
): StaffService {
  let people = FIGMA_STAFF;
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const isOwner = () => !!viewer()?.roles.includes('owner');
  const canSee = (placeId: string) => isOwner() || !!viewer()?.places.some((p) => p.id === placeId);

  function guard(role: Role, placeId: string) {
    if (!canSee(placeId) || (role !== 'staff' && !isOwner()))
      throw refuse(403, 'FORBIDDEN', 'Bạn không có quyền làm việc này.');
  }
  function guardTaken({ phone, email }: { phone: string; email: string }, self?: string) {
    const others = people.filter((e) => e.id !== self);
    if (others.some((e) => e.phone === phone)) throw refuse(422, 'PHONE_TAKEN', 'Số điện thoại này đã có người dùng.');
    if (others.some((e) => e.email === email)) throw refuse(422, 'EMAIL_TAKEN', 'Email này đã có người dùng.');
  }
  function find(id: string) {
    const found = people.find((e) => e.id === id && e.working);
    if (!found) throw refuse(404, 'NOT_FOUND', 'Không tìm thấy nhân viên.');
    guard(found.role, found.place.id);
    return found;
  }
  const replace = (next: Employee) => (people = people.map((e) => (e.id === next.id ? next : e)));

  return {
    async load() {
      await wait();
      return people.filter((e) => canSee(e.place.id) && (isOwner() || e.role !== 'owner'));
    },
    async add({ placeId, ...rest }) {
      await wait();
      guard(rest.role, placeId);
      guardTaken(rest);
      const n = people.length + 1;
      const employee: Employee = {
        ...rest,
        id: `e${n}`,
        userId: `s${n}`,
        code: code(n),
        endDate: null,
        working: true,
        place: PLACES.find((p) => p.id === placeId)!,
        severalRoles: false,
      };
      people = [...people, employee];
      return { employee, pin: random('0123456789', 6), password: random('abcdefghkmnp', 6) + random('23456789', 4) };
    },
    async change(id, { placeId, ...rest }) {
      await wait();
      const old = find(id);
      guard(rest.role, placeId);
      guardTaken(rest, id);
      replace({ ...old, ...rest, place: PLACES.find((p) => p.id === placeId)! });
    },
    async leave({ id }, lastDay) {
      await wait();
      replace({ ...find(id), working: false, endDate: lastDay });
      clearShifts(id, lastDay);
      return true;
    },
    async newPin(id) {
      await wait();
      find(id);
      return random('0123456789', 6);
    },
    async resetPassword(id) {
      await wait();
      find(id);
      return random('abcdefghkmnp', 6) + random('23456789', 4);
    },
  };
}
