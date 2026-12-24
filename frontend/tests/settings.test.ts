import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  changedKeys,
  checkHoliday,
  checkReturns,
  checkRoles,
  checkSettings,
  formatDateTyping,
  parseDate,
  roleLines,
  showRange,
} from '../src/features/settings/rules.ts';
import type { Holiday, Person } from '../src/features/settings/types.ts';
import { createMockSettings } from '../src/mocks/settings.ts';
import { PLACES } from '../src/mocks/places.ts';

const PEOPLE: Person[] = [
  { id: 'u1', name: 'Lê Thị Hà', owner: true, at: {} },
  { id: 'u2', name: 'Ngô Thanh Tùng', owner: false, at: { ch1: 'manager' } },
];
const mock = () => createMockSettings({ people: PEOPLE, thisTerminal: () => null, delay: 0 });

test('đủ 8 ngưỡng với mức ban đầu đã chốt (TC-SYS-03-06)', async () => {
  const { general } = await mock().load();
  const { discountPct, nearExpiryDays, receivingMinDays, cashGap, lateGraceMin, earlyMin, lateCount, gapCount } = general;
  assert.deepEqual(
    [discountPct, nearExpiryDays, receivingMinDays, cashGap, lateGraceMin, earlyMin, lateCount, gapCount],
    [10, 60, 60, 200_000, 5, 30, 3, 3],
  );
  assert.deepEqual(checkSettings(general), {});
});

test('ô để trống hoặc ngoài khoảng cho phép thì báo đúng ô đó', async () => {
  const { general } = await mock().load();
  assert.deepEqual(checkSettings({ ...general, discountPct: null }), { discountPct: 'Nhập từ 0 đến 100' });
  assert.deepEqual(checkSettings({ ...general, discountPct: 101 }), { discountPct: 'Nhập từ 0 đến 100' });
  assert.deepEqual(checkSettings({ ...general, discountPct: 0 }), {});
  assert.deepEqual(checkSettings({ ...general, lateCount: 0 }), { lateCount: 'Nhập từ 1 đến 31' });
});

test('mức được lệch phải nhỏ hơn mức để lại két', async () => {
  const { general } = await mock().load();
  assert.deepEqual(checkSettings({ ...general, floatGap: 1_000_000 }), {
    floatGap: 'Phải nhỏ hơn mức để lại két',
  });
});

test('chỉ gửi những ô đã đổi, đổi rồi trả lại như cũ thì không còn gì để lưu', async () => {
  const { general } = await mock().load();
  assert.deepEqual(changedKeys(general, { ...general, discountPct: 8, payCard: false }), ['discountPct', 'payCard']);
  assert.deepEqual(changedKeys(general, { ...general }), []);
});

test('lưu ngưỡng giảm giá 8% thì lần mở sau thấy 8%, các ngưỡng khác giữ nguyên', async () => {
  const service = mock();
  await service.saveGeneral({ discountPct: 8 });
  const { general } = await service.load();
  assert.equal(general.discountPct, 8);
  assert.equal(general.nearExpiryDays, 60);
});

test('thu hồi máy nào thì chỉ máy đó mất khỏi danh sách (TC-SYS-03-03)', async () => {
  const service = mock();
  const before = (await service.load()).terminals;
  await service.revokeTerminal(before[1].id);
  const after = (await service.load()).terminals;
  assert.deepEqual(
    after.map((t) => t.id),
    before.filter((_, i) => i !== 1).map((t) => t.id),
  );
});

test('máy đang mở vừa đăng ký thì có trong danh sách (TC-SYS-03-01)', async () => {
  const service = createMockSettings({
    people: PEOPLE,
    thisTerminal: () => ({ name: 'Quầy 02', place: PLACES[1] }),
    delay: 0,
  });
  const added = (await service.load()).terminals.find((t) => t.name === 'Quầy 02');
  assert.equal(added?.placeId, 'ch2');
});

test('thu hồi chính máy đang mở thì máy đó không tự hiện lại', async () => {
  const terminal = { name: 'Quầy 02', place: PLACES[1] };
  const service = createMockSettings({ people: PEOPLE, thisTerminal: () => terminal, delay: 0 });
  const added = (await service.load()).terminals.find((t) => t.name === 'Quầy 02')!;
  await service.revokeTerminal(added.id);
  assert.ok(!(await service.load()).terminals.some((t) => t.name === 'Quầy 02'));
});

test('gõ ngày: tự thêm dấu gạch chéo', () => {
  assert.equal(formatDateTyping('0109'), '01/09');
  assert.equal(formatDateTyping('01092027'), '01/09/2027');
  assert.equal(formatDateTyping('01/09/20279'), '01/09/2027');
  assert.equal(formatDateTyping('01/'), '01');
});

test('đọc ngày: không nhận ngày không có thật', () => {
  assert.equal(parseDate('01/09/2027'), '2027-09-01');
  assert.equal(parseDate('31/02/2027'), null);
  assert.equal(parseDate('29/02/2028'), '2028-02-29');
  assert.equal(parseDate('1/9/27'), null);
});

test('hiện khoảng ngày lễ như Figma', () => {
  assert.equal(showRange('2027-01-01', '2027-01-01'), '01/01/2027');
  assert.equal(showRange('2027-02-05', '2027-02-09'), '05/02 – 09/02/2027');
  assert.equal(showRange('2027-12-31', '2028-01-01'), '31/12/2027 – 01/01/2028');
});

test('ngày lễ: hệ số không thấp hơn 300%, ngày cuối không trước ngày đầu (BR-17)', () => {
  const draft = { name: 'Quốc khánh', from: '01/09/2027', to: '02/09/2027', rate: '300' };
  assert.deepEqual(checkHoliday(draft, []), {});
  assert.deepEqual(checkHoliday({ ...draft, rate: '299' }, []), { rate: 'Không thấp hơn 300%' });
  assert.deepEqual(checkHoliday({ ...draft, name: ' ' }, []), { name: 'Nhập tên ngày lễ' });
  assert.deepEqual(checkHoliday({ ...draft, to: '31/08/2027' }, []), { to: 'Không được trước ngày bắt đầu' });
  assert.deepEqual(checkHoliday({ ...draft, from: '32/09/2027' }, []), { from: 'Nhập ngày có thật, ví dụ 01/09/2027' });
});

test('ngày lễ: không trùng ngày với dòng khác, nhưng sửa chính nó thì được', () => {
  const list: Holiday[] = [{ id: 'h1', name: 'Quốc khánh', from: '2027-09-01', to: '2027-09-02', rate: 300 }];
  const draft = { name: 'Nghỉ bù', from: '02/09/2027', to: '03/09/2027', rate: '300' };
  assert.deepEqual(checkHoliday(draft, list), { from: 'Trùng với Quốc khánh' });
  assert.deepEqual(checkHoliday(draft, list, 'h1'), {});
});

test('thêm ngày lễ thì danh sách vẫn xếp theo ngày', async () => {
  const service = mock();
  await service.saveHoliday({ name: 'Giỗ Tổ', from: '2027-04-16', to: '2027-04-16', rate: 300 });
  const { holidays } = await service.load();
  assert.deepEqual(
    holidays.map((h) => h.from),
    holidays.map((h) => h.from).sort(),
  );
  assert.ok(holidays.some((h) => h.name === 'Giỗ Tổ'));
});

test('đổi trả: hạn đổi món không ngắn hơn hạn hoàn tiền (BR-05)', async () => {
  const { returns } = await mock().load();
  assert.deepEqual(checkReturns(returns), {});
  assert.deepEqual(checkReturns({ ...returns, storeRefund: '14' }), {
    storeExchange: 'Không được ngắn hơn hạn hoàn tiền',
  });
  assert.deepEqual(checkReturns({ ...returns, webExchange: '3' }), {
    webExchange: 'Không được ngắn hơn hạn hoàn tiền',
  });
});

test('ghi vai trò của một người theo từng nơi (Q3)', () => {
  assert.deepEqual(roleLines({ owner: false, at: { ch2: 'staff', ch1: 'manager' } }, PLACES), [
    'Quản lý Cửa hàng 1',
    'Nhân viên Cửa hàng 2',
  ]);
  assert.deepEqual(roleLines({ owner: true, at: {} }, PLACES), ['Chủ']);
});

test('gán vai trò: phải còn ít nhất một nơi, Chủ không tự bỏ vai trò của mình', () => {
  assert.equal(checkRoles({ owner: false, at: { ch1: 'staff' } }, false), '');
  assert.match(checkRoles({ owner: false, at: {} }, false), /ít nhất một nơi/);
  assert.match(checkRoles({ owner: false, at: { ch1: 'manager' } }, true), /không thể tự bỏ/);
  assert.equal(checkRoles({ owner: true, at: {} }, true), '');
});
