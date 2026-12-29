import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createStaffService } from '../src/features/staff/api-service.ts';
import {
  canEditStaff,
  checkStaff,
  filterStaff,
  refusalOf,
  staffGroups,
  staffTabs,
  toNewEmployee,
} from '../src/features/staff/rules.ts';
import type { Employee, StaffDraft } from '../src/features/staff/types.ts';
import { ApiError, createApi } from '../src/lib/api.ts';
import { PLACES } from '../src/mocks/places.ts';
import { createMockStaff, FIGMA_STAFF } from '../src/mocks/staff.ts';
import { fakeGateway, memoryVault } from './server.ts';

const [store1, store2] = PLACES;
const OWNER = { id: 'u1', roles: ['owner' as const] };
const MANAGER = { id: 'u2', roles: ['manager' as const] };
const vy = FIGMA_STAFF.find((e) => e.name === 'Phạm Thảo Vy')!;
const draft = (part: Partial<StaffDraft> = {}): StaffDraft => ({
  name: 'Mai Phương Thảo',
  phone: '0900 000 999',
  email: 'Mai.Thao@bloomie.example',
  placeId: store1.id,
  employment: 'part',
  startDate: '28/12/2026',
  role: 'staff',
  ...part,
});
const names = (list: Employee[]) => list.map((e) => e.name);

test('danh sách chia theo chức vụ, nhân viên chia theo từng nơi như Figma', () => {
  assert.deepEqual(
    staffGroups(FIGMA_STAFF, PLACES).map((g) => [g.title, g.note]),
    [
      ['Chủ cửa hàng', '1 người'],
      ['Quản lý', '4 người, mỗi nơi một người'],
      ['Nhân viên cửa hàng 1', '8 người'],
      ['Nhân viên cửa hàng 2', '4 người'],
      ['Nhân viên cửa hàng 3', '4 người'],
      ['Nhân viên kho tổng', '2 người'],
    ],
  );
  assert.deepEqual(
    staffTabs(FIGMA_STAFF).map((t) => t.label),
    ['Tất cả (23)', 'Chủ (1)', 'Quản lý (4)', 'Nhân viên (18)'],
  );
});

test('hai Quản lý cùng nơi thì không ghi mỗi nơi một người, nơi có tên riêng thì giữ nguyên', () => {
  const place = { ...store1, id: 'x', name: 'Bloomie Cầu Giấy' };
  const people = [
    { ...vy, id: 'a', role: 'manager' as const },
    { ...vy, id: 'b', role: 'manager' as const },
    { ...vy, id: 'c', place },
  ];
  assert.deepEqual(
    staffGroups(people, [store1]).map((g) => [g.title, g.note]),
    [
      ['Quản lý', '2 người'],
      ['Nhân viên Bloomie Cầu Giấy', '1 người'],
    ],
  );
});

test('tìm theo tên không dấu, mã, số điện thoại; lọc người đã nghỉ', () => {
  const find = (text: string) => names(filterStaff(FIGMA_STAFF, text, 'working'));
  assert.deepEqual(find('pham thao'), ['Phạm Thảo Vy']);
  assert.deepEqual(find('nv003'), ['Phạm Thảo Vy']);
  assert.deepEqual(find('0900 000 003'), ['Phạm Thảo Vy']);
  assert.deepEqual(find('không có ai'), []);
  const people = [vy, { ...vy, id: 'x', name: 'Người Cũ', working: false }];
  assert.deepEqual(names(filterStaff(people, '', 'working')), ['Phạm Thảo Vy']);
  assert.deepEqual(names(filterStaff(people, '', 'left')), ['Người Cũ']);
  assert.equal(filterStaff(people, '', 'all').length, 2);
});

test('thiếu ô nào thì chỉ báo ô đó', () => {
  assert.deepEqual(checkStaff(draft(), FIGMA_STAFF), {});
  for (const [key, empty] of [
    ['name', ' '],
    ['phone', ''],
    ['email', ''],
    ['placeId', null],
    ['employment', null],
    ['startDate', ''],
    ['role', null],
  ] as const)
    assert.deepEqual(Object.keys(checkStaff(draft({ [key]: empty }), FIGMA_STAFF)), [key]);
  assert.ok(checkStaff(draft({ phone: '12345' }), []).phone);
  assert.ok(checkStaff(draft({ email: 'mai' }), []).email);
  assert.ok(checkStaff(draft({ startDate: '31/02/2027' }), []).startDate);
});

test('trùng SĐT hoặc email thì báo đúng ô, sửa chính mình thì không tính là trùng', () => {
  assert.deepEqual(checkStaff(draft({ phone: '+84 900 000 003' }), FIGMA_STAFF), {
    phone: 'Phạm Thảo Vy (NV003) đang dùng số này',
  });
  assert.deepEqual(Object.keys(checkStaff(draft({ email: vy.email.toUpperCase() }), FIGMA_STAFF)), ['email']);
  assert.deepEqual(checkStaff(draft({ phone: vy.phone, email: vy.email }), FIGMA_STAFF, vy.id), {});
});

test('Quản lý chỉ sửa được Nhân viên, không ai sửa hồ sơ người đã nghỉ', () => {
  const owner = FIGMA_STAFF.find((e) => e.role === 'owner')!;
  const manager = FIGMA_STAFF.find((e) => e.role === 'manager')!;
  assert.ok(canEditStaff(OWNER.roles, owner) && canEditStaff(OWNER.roles, manager) && canEditStaff(OWNER.roles, vy));
  assert.ok(canEditStaff(MANAGER.roles, vy));
  assert.ok(!canEditStaff(MANAGER.roles, manager) && !canEditStaff(MANAGER.roles, owner));
  assert.ok(!canEditStaff(OWNER.roles, { ...vy, working: false }));
});

test('server từ chối thì hiện đúng ô, mất mạng thì mời thử lại', () => {
  const said = (status: number, code: string) => refusalOf(new ApiError(status, { code, detail: 'Câu của server.' }));
  assert.deepEqual(said(422, 'PHONE_TAKEN'), { field: 'phone', message: 'Câu của server.' });
  assert.deepEqual(said(422, 'EMAIL_TAKEN'), { field: 'email', message: 'Câu của server.' });
  assert.deepEqual(said(403, 'FORBIDDEN'), { message: 'Câu của server.' });
  assert.match(said(500, 'INTERNAL').message, /thử lại/);
  assert.match(refusalOf(new TypeError('fetch failed')).message, /thử lại/);
});

test('API: đọc danh sách, thêm, sửa, nghỉ việc, cấp PIN, đặt lại mật khẩu', async (t) => {
  const row = {
    id: 'e3',
    userId: 'u3',
    code: 'NV003',
    fullName: 'Phạm Thảo Vy',
    phone: '0900000003',
    email: 'vy@bloomie.example',
    employmentType: 'FULL_TIME',
    startDate: '2026-01-05',
    endDate: null,
    status: 'ACTIVE',
    branchId: 'b1',
    branchName: 'Cửa hàng 1',
    branchKind: 'STORE',
    role: 'STAFF',
    severalRoles: false,
  };
  let clearing = 200;
  const gateway = await fakeGateway(t, ({ route }) => {
    if (route === 'GET employees') return [200, [row]];
    if (route === 'POST /api/workforce/v1/shifts/clear') return [clearing, { removed: 2 }];
    if (route === 'POST employees') return [201, { employee: row, pin: '111222', temporaryPassword: 'tam' }];
    if (route === 'POST employees/e3/pin') return [200, { pin: '333444' }];
    if (route === 'POST employees/e3/password') return [200, { temporaryPassword: 'tam2' }];
    return [204];
  });
  const api = createApi(gateway.url, memoryVault());
  api.open({ accessToken: 'a', refreshToken: 'r' });
  const staff = createStaffService(api);

  const [found] = await staff.load();
  assert.deepEqual(found, {
    id: 'e3',
    userId: 'u3',
    code: 'NV003',
    name: 'Phạm Thảo Vy',
    phone: '0900000003',
    email: 'vy@bloomie.example',
    employment: 'full',
    startDate: '2026-01-05',
    endDate: null,
    working: true,
    place: { id: 'b1', name: 'Cửa hàng 1', short: 'CH 1', kind: 'store' },
    role: 'staff',
    severalRoles: false,
  });

  const wanted = toNewEmployee(draft({ placeId: 'b1' }));
  assert.deepEqual(await staff.add(wanted), { employee: found, pin: '111222', password: 'tam' });
  assert.deepEqual(gateway.seen.at(-1)!.body, {
    fullName: 'Mai Phương Thảo',
    phone: '0900000999',
    email: 'mai.thao@bloomie.example',
    employmentType: 'PART_TIME',
    startDate: '2026-12-28',
    role: 'STAFF',
    branchId: 'b1',
  });
  await staff.change('e3', wanted);
  assert.equal(gateway.seen.at(-1)!.route, 'PUT employees/e3');
  assert.deepEqual(gateway.seen.at(-1)!.body, {
    fullName: 'Mai Phương Thảo',
    phone: '0900000999',
    email: 'mai.thao@bloomie.example',
    employmentType: 'PART_TIME',
    role: 'STAFF',
    branchId: 'b1',
  });
  assert.equal(await staff.leave(found, '2026-12-31'), true, 'nghỉ việc thì gỡ luôn ca sắp tới');
  assert.deepEqual(gateway.seen.at(-2)!.body, { lastDay: '2026-12-31' });
  assert.deepEqual(gateway.seen.at(-1)!.body, { branchId: 'b1', employeeId: 'e3', lastDay: '2026-12-31' });
  clearing = 503;
  assert.equal(await staff.leave(found, '2026-12-31'), false, 'gỡ ca hỏng thì vẫn là đã nghỉ, app nhắc gỡ tay');
  assert.equal(await staff.newPin('e3'), '333444');
  assert.equal(await staff.resetPassword('e3'), 'tam2');
});

test('dữ liệu giả: mã nối tiếp, chặn trùng, Quản lý chỉ thấy và thêm ở nơi mình', async () => {
  const owner = createMockStaff(() => ({ ...OWNER, places: PLACES }));
  const added = await owner.add(toNewEmployee(draft()));
  assert.equal(added.employee.code, 'NV024');
  assert.match(added.pin, /^\d{6}$/);
  await assert.rejects(owner.add(toNewEmployee(draft())), { code: 'PHONE_TAKEN' });
  await owner.change(added.employee.id, toNewEmployee(draft({ name: ' Mai Phương Thào ' })));
  assert.equal((await owner.load()).at(-1)!.name, 'Mai Phương Thào');
  await owner.leave(added.employee, '2026-12-31');
  assert.equal((await owner.load()).at(-1)!.working, false);

  const manager = createMockStaff(() => ({ ...MANAGER, places: [store1] }));
  const seen = await manager.load();
  assert.equal(seen.length, 9);
  assert.ok(seen.every((e) => e.place.id === store1.id && e.role !== 'owner'));
  await assert.rejects(manager.add(toNewEmployee(draft({ placeId: store2.id }))), { status: 403 });
  await assert.rejects(manager.add(toNewEmployee(draft({ role: 'manager' }))), { status: 403 });
});
