import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addMonths, askText, canAsk, canClose, canReopen, checkAsk, dayChip, hoursText, howCounted, isMonth, leftText, monthLabel,
  overtimeRate, shiftText, stageOf,
} from '../src/features/timesheet/rules.ts';
import { createTimesheetService } from '../src/features/timesheet/api-service.ts';
import type { Period, PersonRow, WorkDay } from '../src/features/timesheet/types.ts';
import { createApi } from '../src/lib/api.ts';
import { createMockNotifications } from '../src/mocks/notifications.ts';
import { createMockShifts } from '../src/mocks/shifts.ts';
import { createMockTimesheet } from '../src/mocks/timesheet.ts';
import { fakeGateway, memoryVault } from './server.ts';

const at = (day: string, time: string) => new Date(`${day}T${time}:00+07:00`).toISOString();
const DAY: WorkDay = {
  shiftId: 'ca1', attendanceId: 'a1', branchId: 'ch1', employeeId: 'e3', date: '2026-12-21', shiftName: 'Sáng', start: '06:45', end: '14:45',
  checkInAt: at('2026-12-21', '06:43'), checkOutAt: at('2026-12-21', '14:46'), state: 'DONE', lateMin: 0, earlyLeaveMin: 0, workedMin: 480,
  photoMissing: false, extraMin: 0, overtimeStatus: null, overtimeMin: 0, overtimeNote: null, requests: [],
};
const REQUEST = { field: 'CHECK_OUT', time: at('2026-12-21', '14:45'), reason: 'Quên', reviewNote: null, requestedAt: at('2026-12-21', '19:10') } as const;

test('tháng và giờ công viết như trên màn', () => {
  assert.equal(monthLabel('2026-12'), 'Tháng 12/2026');
  assert.deepEqual([addMonths('2026-12', 1), addMonths('2026-01', -1)], ['2027-01', '2025-12']);
  assert.deepEqual(['2026-12', '2026-13', '12/2026', undefined].map(isMonth), [true, false, false, false]);
  // 11.514 phút là 191,9 giờ; 70.974 phút là 1.182,9 giờ (khung W-73).
  assert.deepEqual([11_514, 70_974, 480, 0].map(hoursText), ['191,9', '1.182,9', '8', '0']);
  assert.equal(shiftText(DAY), 'T2 21/12 · Sáng');
  assert.equal(shiftText({ ...DAY, shiftName: null }), 'T2 21/12 · 06:45 – 14:45');
});

test('nhãn của một ngày: thiếu giờ chấm trước, rồi chờ duyệt, muộn, về sớm', () => {
  assert.equal(dayChip(DAY), null);
  assert.deepEqual(dayChip({ ...DAY, state: 'MISSING_OUT', checkOutAt: null }), { label: 'Thiếu giờ ra', kind: 'wait' });
  assert.deepEqual(dayChip({ ...DAY, state: 'MISSING_IN' }), { label: 'Thiếu giờ vào', kind: 'wait' });
  assert.deepEqual(dayChip({ ...DAY, state: 'ABSENT' }), { label: 'Không chấm công', kind: 'bad' });
  assert.deepEqual(dayChip({ ...DAY, state: 'MISSING_OUT', requests: [{ ...REQUEST, status: 'PENDING' }] }), { label: 'Chờ duyệt', kind: 'wait' });
  assert.equal(dayChip({ ...DAY, state: 'MISSING_OUT', requests: [{ ...REQUEST, status: 'REJECTED' }] })?.label, 'Thiếu giờ ra');
  assert.deepEqual(dayChip({ ...DAY, lateMin: 6 }), { label: 'Muộn 6 phút', kind: 'wait' });
  assert.deepEqual(dayChip({ ...DAY, earlyLeaveMin: 10 }), { label: 'Về sớm 10 phút', kind: 'wait' });
  assert.deepEqual(dayChip({ ...DAY, state: 'WORKING' }), { label: 'Đang trong ca', kind: 'info' });
});

test('cách tính một ngày cộng lại đúng giờ công (BR-10)', () => {
  assert.deepEqual(howCounted({ ...DAY, lateMin: 6, earlyLeaveMin: 10, workedMin: 464, extraMin: 0 }), [
    ['Giờ ca', '8 giờ'], ['Muộn', '– 6 phút'], ['Về sớm', '– 10 phút'], ['Giờ công', '7 giờ 44 phút'],
  ]);
  assert.deepEqual(howCounted({ ...DAY, extraMin: 60, overtimeStatus: 'PENDING' }).at(-1), ['Làm thêm 1 giờ', 'Chờ duyệt']);
  assert.deepEqual(howCounted({ ...DAY, extraMin: 60, overtimeStatus: 'APPROVED', overtimeMin: 60 }).at(-1), ['Làm thêm', '1 giờ']);
  assert.deepEqual(howCounted({ ...DAY, extraMin: 60, overtimeStatus: 'REJECTED' }).at(-1), ['Làm thêm 1 giờ', 'Không được duyệt']);
  assert.deepEqual(howCounted({ ...DAY, state: 'MISSING_OUT', checkOutAt: null, workedMin: 0 }), [['Giờ ca', '8 giờ'], ['Giờ công', 'Chưa tính']]);
});

test('giờ đề nghị ghi giờ cũ và giờ xin', () => {
  assert.equal(askText({ field: 'CHECK_OUT', oldValue: null, newValue: at('2026-12-21', '14:45') }), 'Ra: thiếu, xin 14:45');
  assert.equal(askText({ field: 'CHECK_IN', oldValue: at('2026-12-21', '14:57'), newValue: at('2026-12-21', '14:45') }), 'Vào: 14:57, xin 14:45');
});

test('chỉ xin chỉnh ca đã hết, thuộc kỳ chưa chốt (FR-ATT-09)', () => {
  const now = Date.parse(at('2026-12-21', '14:45'));
  const period = { id: 'k', branchId: 'ch1', confirmation: 'NOT_SENT', workedMin: 0, overtimeMin: 0, confirmedByOther: false } as const;
  assert.equal(canAsk(DAY, [{ ...period, status: 'OPEN' }], now), true);
  assert.equal(canAsk(DAY, [{ ...period, status: 'OPEN' }], now - 60_000), false);
  assert.equal(canAsk(DAY, [{ ...period, status: 'CLOSED' }], now), false);
});

test('tấm xin chỉnh công: thiếu gì thì báo, giờ ngoài ca chỉ nhắc', () => {
  const now = Date.parse(at('2026-12-22', '10:00'));
  const form = { day: DAY, field: 'CHECK_OUT', time: '14:45', reason: 'Quên' } as const;
  assert.deepEqual(checkAsk(form, now), { error: '', warning: '' });
  assert.equal(checkAsk({ ...form, day: null }, now).error, 'Chọn ca cần chỉnh.');
  assert.equal(checkAsk({ ...form, time: '14' }, now).error, 'Nhập giờ và phút, ví dụ 14:45.');
  assert.equal(checkAsk({ ...form, reason: ' ' }, now).error, 'Ghi lý do để Quản lý duyệt.');
  assert.equal(checkAsk({ ...form, time: '06:40' }, now).error, 'Giờ ra phải sau giờ vào.');
  assert.equal(checkAsk({ ...form, field: 'CHECK_IN', time: '14:46' }, now).error, 'Giờ ra phải sau giờ vào.');
  assert.equal(checkAsk({ ...form, time: '15:30' }, Date.parse(at('2026-12-21', '15:00'))).error, 'Giờ này chưa tới.');
  assert.deepEqual(checkAsk({ ...form, time: '15:30' }, now), { error: '', warning: 'Giờ này ngoài ca 06:45 – 14:45. Công chỉ tính trong giờ ca.' });
});

const row = (name: string, confirmation: PersonRow['confirmation']) => ({ name, confirmation, days: [] }) as unknown as PersonRow;
const PERIOD: Period = {
  id: 'k', branchId: 'ch1', month: '2026-12', status: 'OPEN', closedBy: null, closedAt: null, monthOver: true, pending: 0, missing: 0,
  people: [row('Phạm Thảo Vy', 'NOT_SENT'), row('Trần Minh Anh', 'NOT_SENT')],
};

test('bảng công đi từng bước: xử lý, gửi, chờ xác nhận, chốt (SM-07)', () => {
  assert.equal(stageOf({ ...PERIOD, pending: 1 }), 'left');
  assert.equal(stageOf({ ...PERIOD, missing: 1, monthOver: false }), 'left');
  assert.equal(stageOf({ ...PERIOD, monthOver: false }), 'running');
  assert.equal(stageOf(PERIOD), 'toSend');
  assert.equal(stageOf({ ...PERIOD, people: [row('Vy', 'WAITING'), row('Anh', 'CONFIRMED')] }), 'waiting');
  assert.equal(stageOf({ ...PERIOD, people: [row('Vy', 'NOT_SENT'), row('Anh', 'CONFIRMED')] }), 'toSend');
  assert.equal(stageOf({ ...PERIOD, people: [row('Vy', 'CONFIRMED')] }), 'toClose');
  assert.equal(stageOf({ ...PERIOD, pending: 1, status: 'CLOSED' }), 'closed');
  assert.equal(leftText({ ...PERIOD, pending: 2, missing: 1 }), 'Còn 2 yêu cầu chờ duyệt và 1 ca thiếu giờ chấm nên chưa chốt được.');
  assert.equal(leftText({ ...PERIOD, missing: 3 }), 'Còn 3 ca thiếu giờ chấm nên chưa chốt được.');
});

test('hệ số hiện theo khung W-74: Chủ nhật là ngày nghỉ', () => {
  assert.deepEqual(['2026-12-21', '2026-12-20'].map(overtimeRate), ['Ngày thường 150%', 'Ngày nghỉ 200%']);
});

test('gọi đúng đường dẫn workforce-service', async (t) => {
  const gateway = await fakeGateway(t, ({ route }) => {
    if (route === 'POST auth/refresh') return [200, { accessToken: 'a', refreshToken: 'r' }];
    if (route.includes('/overtime?')) return [200, { overtime: [] }];
    if (route.includes('/photos/')) return [200, { data: 'data:image/jpeg;base64,AAAA' }];
    if (route.startsWith('GET')) return [200, { adjustments: [] }];
    return [204];
  });
  const service = createTimesheetService(createApi(gateway.url, memoryVault('r')));
  await service.mine('2026-12');
  await service.ask({ shiftId: 'ca1', field: 'CHECK_OUT', time: '14:45', reason: 'Quên' });
  assert.deepEqual(await service.waiting(), []);
  assert.deepEqual(await service.adjustments('b1', '2026-12'), []);
  await service.decide('q1', false, 'Sai giờ');
  assert.deepEqual(await service.overtime('b1', '2026-12'), []);
  await service.decideOvertime('a1', true);
  assert.equal(await service.photo('a1', 'IN'), 'data:image/jpeg;base64,AAAA');
  await service.period('b1', '2026-12');
  await service.sendPeriod('k1');
  await service.confirm('k1', { workedMin: 480, overtimeMin: 0 });
  await service.close('k1');
  await service.reopen('k1', 'Sót giờ');
  assert.deepEqual(gateway.seen.slice(1).map((s) => s.route.replace('/api/workforce/v1/', '')), [
    'GET me/timesheet?month=2026-12', 'POST attendance-adjustments', 'GET attendance-adjustments/waiting',
    'GET attendance-adjustments?branchId=b1&month=2026-12', 'POST attendance-adjustments/q1/decision', 'GET overtime?branchId=b1&month=2026-12',
    'POST overtime/a1/decision', 'GET attendance/a1/photos/IN', 'GET timesheet-periods?branchId=b1&month=2026-12',
    'POST timesheet-periods/k1/send', 'POST timesheet-periods/k1/confirmations', 'POST timesheet-periods/k1/close', 'POST timesheet-periods/k1/reopen',
  ]);
  assert.deepEqual(gateway.seen[5].body, { decision: 'REJECT', note: 'Sai giờ' });
  assert.deepEqual(gateway.seen[7].body, { decision: 'APPROVE' });
});

/** Dữ liệu giả lúc 10:00 thứ Tư 30/12/2026, đổi người dùng bằng `as`. */
function mock() {
  let viewer: { id: string; roles: ('owner' | 'manager' | 'staff')[] } = { id: 'u3', roles: ['staff'] };
  const now = () => Date.parse('2026-12-30T10:00:00+07:00');
  const told = createMockNotifications(() => viewer, now);
  const shifts = createMockShifts(now, 0, () => viewer, told.tell);
  const service = createMockTimesheet(() => viewer, shifts.published, now, 0, told.tell);
  return {
    service, told: told.service,
    as: (id: 'u1' | 'u2' | 'u3') => {
      viewer = { id, roles: [id === 'u1' ? 'owner' : id === 'u2' ? 'manager' : 'staff'] };
    },
  };
}

test('dữ liệu giả: đi hết tháng 11 từ xin chỉnh công tới mở lại (US-ATT-05)', async () => {
  const { service, told, as } = mock();
  const forgot = (await service.mine('2026-11')).days.find((d) => d.state === 'MISSING_OUT')!;
  assert.equal(forgot.workedMin, 0);
  await service.ask({ shiftId: forgot.shiftId, field: 'CHECK_OUT', time: forgot.end, reason: 'Quên bấm' });

  as('u2');
  const before = await service.period('ch1', '2026-11');
  assert.deepEqual([before.pending, before.missing, before.monthOver], [1, 1, true]);
  await assert.rejects(service.sendPeriod(before.id), { code: 'TIMESHEET_NOT_READY' });
  const [asked] = (await service.waiting()).filter((q) => q.date === forgot.date);
  await service.decide(asked.id, true);
  await assert.rejects(service.decide(asked.id, true), { code: 'ALREADY_DECIDED' });
  await service.sendPeriod(before.id);
  await assert.rejects(service.close(before.id), { code: 'TIMESHEET_NOT_READY' });

  as('u3');
  assert.match((await told.mine()).notifications[0].title, /Bảng công tháng 11/);
  const own = await service.mine('2026-11');
  assert.equal(own.days.find((d) => d.shiftId === forgot.shiftId)!.workedMin, 480);
  const [period] = own.periods;
  assert.equal(period.confirmation, 'WAITING');
  await assert.rejects(service.confirm(period.id!, { workedMin: period.workedMin - 480, overtimeMin: period.overtimeMin }), { code: 'HOURS_CHANGED' });
  await service.confirm(period.id!, period);

  as('u2');
  const me = (await service.mine('2026-11')).periods[0];
  await service.confirm(me.id!, me);
  assert.equal(stageOf(await service.period('ch1', '2026-11')), 'toClose');
  await service.close(before.id);
  as('u3');
  await assert.rejects(service.ask({ shiftId: forgot.shiftId, field: 'CHECK_OUT', time: '14:00', reason: 'Sai' }), { code: 'TIMESHEET_CLOSED' });
  await assert.rejects(service.reopen(before.id, 'Sót giờ'), { code: 'FORBIDDEN' });
  // D-095: Quản lý vắng thì Chủ mở lại được, nhưng không chốt được.
  as('u1');
  await service.reopen(before.id, 'Tùng nghỉ phép');
  await assert.rejects(service.close(before.id), { code: 'FORBIDDEN' });
  as('u2');
  await service.close(before.id);
  await service.reopen(before.id, 'Sót giờ');
  assert.equal((await service.period('ch1', '2026-11')).status, 'OPEN');
});

test('dữ liệu giả: yêu cầu của Quản lý do Chủ duyệt (D-070), tháng chưa hết thì chưa gửi', async () => {
  const { service, as } = mock();
  as('u2');
  const list = await service.adjustments('ch1', '2026-12');
  const own = list.find((q) => q.mine)!;
  assert.equal(own.canDecide, false);
  await assert.rejects(service.decide(own.id, true), { code: 'FORBIDDEN' });
  assert.ok(!(await service.waiting()).some((q) => q.id === own.id));
  as('u1');
  assert.ok((await service.waiting()).every((q) => q.name === 'Ngô Thanh Tùng'));
  await service.decide(own.id, true);
  as('u2');
  for (const q of await service.waiting()) await service.decide(q.id, true);
  const period = await service.period('ch1', '2026-12');
  assert.equal(period.monthOver, false);
  await assert.rejects(service.sendPeriod(period.id), { code: 'MONTH_NOT_OVER' });
});

test('dữ liệu giả: làm thêm dưới 15 phút không hiện, duyệt xong mới tính (D-094)', async () => {
  const { service, as } = mock();
  as('u2');
  const list = await service.overtime('ch1', '2026-12');
  assert.ok(list.length > 0 && list.every((o) => o.extraMin >= 15));
  const one = list.find((o) => o.canDecide)!;
  await assert.rejects(service.decideOvertime(one.id, false, ''), { code: 'REASON_REQUIRED' });
  await service.decideOvertime(one.id, true);
  const person = (await service.period('ch1', '2026-12')).people.find((p) => p.employeeId === one.employeeId)!;
  assert.equal(person.overtimeMin, one.extraMin);
});

test('gửi và chốt chỉ Quản lý, mở lại thì cả Chủ (D-095)', () => {
  assert.deepEqual([canClose(['owner']), canClose(['manager']), canClose(['staff'])], [false, true, false]);
  assert.deepEqual([canReopen(['owner']), canReopen(['manager']), canReopen(['staff'])], [true, true, false]);
});
