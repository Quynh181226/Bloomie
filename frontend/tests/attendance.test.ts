import assert from 'node:assert/strict';
import { test } from 'node:test';

import { cardView, counterNote, workedText } from '../src/features/attendance/rules.ts';
import type { Card } from '../src/features/attendance/types.ts';
import { createKioskService } from '../src/features/kiosk/api-service.ts';
import { createApi } from '../src/lib/api.ts';
import { createMockAttendance } from '../src/mocks/attendance.ts';
import { createMockShifts } from '../src/mocks/shifts.ts';
import { fakeGateway, memoryVault } from './server.ts';

const THU = '2026-12-24';
const at = (time: string, day = THU) => Date.parse(`${day}T${time}:00+07:00`);
const iso = (time: string) => new Date(at(time)).toISOString();

const CARD: Card = {
  state: 'NOT_IN', date: THU, shiftId: 'ca1', shiftName: 'Sáng', start: '06:45', end: '14:45', opensAt: '06:15',
  checkInAt: null, checkOutAt: null, lateMin: 0, earlyLeaveMin: 0, workedMin: null, photoMissing: false, takePhoto: true,
};

test('thẻ chưa vào ca có nút Vào ca, đang trong ca có nút Ra ca', () => {
  const before = cardView(CARD);
  assert.deepEqual([before.status, before.action, before.shift, before.day], ['Chưa vào ca', 'IN', 'Ca sáng 06:45 – 14:45', 'Thứ Năm, 24/12/2026']);
  assert.deepEqual(before.checkIn, { time: '--:--', note: '', good: true });

  const during = cardView({ ...CARD, state: 'WORKING', checkInAt: iso('06:42') });
  assert.deepEqual([during.status, during.action], ['Đang trong ca', 'OUT']);
  assert.deepEqual(during.checkIn, { time: '06:42', note: 'Đúng giờ', good: true });
  assert.equal(cardView({ ...CARD, shiftName: null, start: '09:00', end: '13:00' }).shift, '09:00 – 13:00');
});

test('thẻ ghi rõ muộn, về sớm và giờ công', () => {
  const late = cardView({ ...CARD, state: 'WORKING', checkInAt: iso('06:51'), lateMin: 6 });
  assert.deepEqual(late.checkIn, { time: '06:51', note: 'Muộn 6 phút', good: false });
  const done = cardView({ ...CARD, state: 'DONE', checkInAt: iso('06:38'), checkOutAt: iso('14:35'), earlyLeaveMin: 10, workedMin: 470 });
  assert.deepEqual([done.status, done.action, done.note], ['Đã ra ca', null, 'Giờ công hôm nay: 7 giờ 50 phút']);
  assert.deepEqual(done.checkOut, { time: '14:35', note: 'Sớm 10 phút', good: false });
  const veryLate = cardView({ ...CARD, state: 'WORKING', checkInAt: iso('09:14'), lateMin: 149 });
  assert.equal(veryLate.checkIn.note, 'Muộn 2 giờ 29 phút');
  assert.deepEqual([480, 45, 0].map(workedText), ['8 giờ', '45 phút', '0 phút']);
});

test('không chấm được thì không có nút và nói phải làm gì', () => {
  const none = cardView({ ...CARD, state: 'NO_SHIFT', shiftId: null, shiftName: null, start: null, end: null, opensAt: null });
  assert.deepEqual([none.status, none.shift, none.action, none.note], ['Hôm nay không có ca', 'Không có', null, 'Bạn liên hệ Quản lý nếu lịch chưa đúng.']);
  const early = cardView({ ...CARD, state: 'TOO_EARLY' });
  assert.deepEqual([early.status, early.action, early.note], ['Chưa vào ca', null, 'Bạn chấm vào được từ 06:15.']);
  const missed = cardView({ ...CARD, state: 'MISSED' });
  assert.deepEqual([missed.status, missed.action, missed.note], ['Chưa vào ca', null, 'Ca này đã hết giờ. Bạn liên hệ Quản lý nhé.']);
});

test('dòng dưới màn chờ: ca đang diễn ra và người đã vào', () => {
  const shifts = [
    { name: 'Sáng', start: '06:45', end: '14:45', here: ['Phạm Thảo Vy', 'Trần Minh Anh'] },
    { name: null, start: '09:00', end: '13:00', here: ['Lý Ngọc Mai'] },
    { name: 'Chiều', start: '14:45', end: '22:45', here: [] },
  ];
  assert.equal(counterNote(shifts, at('10:00')), 'Đang trong ca sáng 06:45 – 14:45. Đã vào: Phạm Thảo Vy, Trần Minh Anh, Lý Ngọc Mai.');
  assert.equal(counterNote(shifts.slice(2), at('14:45')), 'Đang trong ca chiều 14:45 – 22:45. Chưa ai vào ca.');
  assert.equal(counterNote(shifts.map((s) => ({ ...s, here: [] })), at('06:20')), 'Hiện không có ca. Ca sáng bắt đầu lúc 06:45.');
  assert.equal(counterNote(shifts.slice(1, 2).map((s) => ({ ...s, here: [] })), at('08:00')), 'Hiện không có ca. Ca tiếp theo bắt đầu lúc 09:00.');
  assert.equal(counterNote(shifts.map((s) => ({ ...s, here: [] })), at('22:45')), 'Hôm nay không còn ca nào.');
  assert.equal(counterNote([], at('10:00')), 'Hôm nay chưa có ca nào trong lịch đã công bố.');
  // Vy quên Ra ca hoặc đang làm nốt: vẫn thấy tên để nhắc.
  assert.equal(counterNote(shifts.slice(0, 1), at('15:00')), 'Hôm nay không còn ca nào. Chưa ra ca: Phạm Thảo Vy, Trần Minh Anh.');
});

test('máy quầy gọi đúng đường dẫn chấm công bằng phiên của người vừa nhập mã', async (t) => {
  const gateway = await fakeGateway(t, ({ route }) => {
    if (route.includes('pin-sessions')) return [200, { employeeId: 'e2', employeeCode: 'NV002', name: 'Ngô Thanh Tùng', role: 'MANAGER', kioskSessionToken: 'pin' }];
    if (route.includes('/kiosk/shifts')) return [200, { shifts: [{ name: 'Sáng', start: '06:45', end: '14:45', here: [] }] }];
    if (route.includes('kiosk/terminal')) return [200, { name: 'Quầy 01', branchId: 'b1', branchName: 'Cửa hàng 1', branchKind: 'STORE', takePhoto: false }];
    return [201, CARD];
  });
  const saved = JSON.stringify({ token: 'may', terminal: { name: 'Quầy 01', place: { id: 'b1', name: 'Cửa hàng 1' } } });
  const kiosk = createKioskService(createApi(gateway.url, memoryVault()), memoryVault(saved));
  const entered = await kiosk.enterPin('246813', 'ATTENDANCE');
  assert.ok(entered.ok);
  assert.equal(entered.person.role, 'manager');
  assert.equal(gateway.seen[0].body!.purpose, 'ATTENDANCE');

  assert.deepEqual(await kiosk.attendance(entered.session), CARD);
  assert.equal(gateway.seen[1].route, 'GET /api/workforce/v1/kiosk/attendance');
  assert.equal(gateway.seen[1].headers.authorization, 'Bearer pin');
  await kiosk.clock(entered.session, { shiftId: 'ca1', action: 'IN', photo: null });
  assert.equal(gateway.seen[2].route, 'POST /api/workforce/v1/kiosk/attendance');
  assert.deepEqual(gateway.seen[2].body, { shiftId: 'ca1', action: 'IN', photo: null });
  assert.equal(gateway.seen[2].headers['x-device-token'], 'may');

  assert.equal((await kiosk.shifts())[0].name, 'Sáng');
  assert.equal(gateway.seen[3].headers.authorization, undefined);
  await kiosk.check();
  assert.equal(kiosk.terminal.get()?.takePhoto, false);
});

test('dữ liệu giả: vào muộn, bấm lại giữ lần đầu, ra ca có giờ công', async () => {
  let now = at('06:00');
  const mock = createMockAttendance(createMockShifts(() => now).published, () => now);
  assert.equal((await mock.card('e3', 'ch1')).state, 'TOO_EARLY');
  now = at('06:51');
  const card = await mock.card('e3', 'ch1');
  assert.deepEqual([card.state, card.shiftName], ['NOT_IN', 'Sáng']);
  const press = { shiftId: card.shiftId!, action: 'IN' as const, photo: null };
  assert.deepEqual([(await mock.press('e3', 'ch1', press)).lateMin, (await mock.today('ch1'))[0].here], [6, ['Phạm Thảo Vy']]);
  now = at('07:30');
  assert.equal((await mock.press('e3', 'ch1', press)).checkInAt, iso('06:51'));
  now = at('14:47');
  const done = await mock.press('e3', 'ch1', { ...press, action: 'OUT' });
  assert.deepEqual([done.state, done.workedMin, done.photoMissing], ['DONE', 474, true]);
  assert.equal((await mock.card('e7', 'ch1')).state, 'NO_SHIFT');
});
