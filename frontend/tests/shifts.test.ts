import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  cellText,
  checkFree,
  checkHours,
  checkTemplate,
  coverage,
  duration,
  freeChoice,
  freeChoices,
  freeText,
  findGaps,
  gapSummary,
  gapText,
  offered,
  ownHours,
  ownText,
  registration,
  sendLabel,
  setDay,
  suggest,
} from '../src/features/shifts/rules.ts';
import type { Person, Shift, ShiftTemplate } from '../src/features/shifts/types.ts';
import { createMockShifts } from '../src/mocks/shifts.ts';
import { createMockTasks } from '../src/mocks/tasks.ts';

const USERS = { vy: 'u3', tung: 'u2', ha: 'u1' };
const as = (id: string) => () => ({ id });

const MON = '2026-12-28';
const SAT = '2027-01-02';
const NOW = Date.parse('2026-12-25T10:00:00+07:00');

const main = (id: string, name: string, start: string, end: string, weekday: number, weekend: number): ShiftTemplate => ({
  id, name, kind: 'MAIN', start, end, weekday, weekend,
});
const short = (id: string, name: string, start: string, end: string): ShiftTemplate => ({
  id, name, kind: 'SHORT', start, end, weekday: null, weekend: null,
});
const EVENING = main('c', 'Chiều', '14:45', '22:45', 1, 4);
const TEMPLATES = [
  main('s', 'Sáng', '06:45', '14:45', 1, 1),
  EVENING,
  short('dc', 'Đầu chiều', '14:45', '18:45'),
  short('t', 'Tối', '18:45', '22:45'),
  short('ct', 'Chiều tối', '16:45', '22:45'),
];
const shift = (employeeId: string, date: string, start: string, end: string, over: Partial<Shift> = {}): Shift => ({
  id: `${employeeId}${date}${start}`, employeeId, date, start, end, name: null, templateId: null, clocked: false, ...over,
});
const person = (name: string, employment: 'full' | 'part'): Person => ({
  id: name, userId: name, name, employment, working: true, homePlace: null,
});
const LINH = person('Bùi Khánh Linh', 'part');
const VY = person('Phạm Thảo Vy', 'full');
const FREE = { employeeId: LINH.id, date: SAT, start: '17:00', end: '22:45' };
const hours = (start: string, end: string, over: object = {}) =>
  checkHours({ person: LINH, start, end, others: [], free: FREE, registering: true, ...over });

test('BR-35: đếm người theo khung giờ, ca ngắn tính vào định mức ca chính', () => {
  // Ví dụ của BR-35: cần 4, một người chỉ làm tới 18:45.
  const four = [...['a', 'b', 'c'].map((id) => shift(id, SAT, '14:45', '22:45')), shift('d', SAT, '14:45', '18:45')];
  const [gap, ...more] = findGaps([EVENING], four, MON).filter((g) => g.date === SAT);
  assert.deepEqual(more, []);
  assert.deepEqual([gap.start, gap.end, gap.have, gap.need], ['18:45', '22:45', 3, 4]);
  assert.equal(gapText(gap), 'T7 02 từ 18:45 đến 22:45 thiếu 1 người (3/4)');
  assert.deepEqual(coverage(EVENING, four, SAT), { label: 'Thiếu 1 từ 18:45', enough: false });
  const filled = [...four, shift('e', SAT, '18:45', '22:45')];
  assert.deepEqual(coverage(EVENING, filled, SAT), { label: '4/4 đủ', enough: true });
  // Thiếu cả ca, thiếu lúc đầu ca, và lúc thiếu nhiều lúc thiếu ít.
  assert.equal(coverage(EVENING, [], MON).label, 'Thiếu 1');
  assert.equal(coverage(EVENING, [shift('a', MON, '16:00', '22:45')], MON).label, 'Thiếu 1 đến 16:00');
  assert.equal(coverage(EVENING, [shift('a', SAT, '16:00', '18:00')], SAT).label, 'Thiếu 4');
});

test('một người có hai ca trùng giờ chỉ đếm một lần', () => {
  const twice = [shift('a', MON, '14:45', '22:45'), shift('a', MON, '14:45', '22:45', { id: 'x' })];
  assert.equal(coverage(EVENING, twice, MON).label, '1/1 đủ');
});

test('nhiều chỗ thiếu thì chỉ kể hai chỗ đầu', () => {
  const gaps = findGaps([EVENING], [], MON);
  assert.equal(gaps.length, 7);
  assert.equal(
    gapSummary(gaps),
    'T2 28 từ 14:45 đến 22:45 thiếu 1 người (0/1); T3 29 từ 14:45 đến 22:45 thiếu 1 người (0/1); và 5 khung giờ khác',
  );
  assert.equal(gapSummary(gaps.slice(0, 1)), 'T2 28 từ 14:45 đến 22:45 thiếu 1 người (0/1)');
});

test('ô lưới: ca chính ghi tên, ca ngắn và giờ riêng ghi giờ', () => {
  assert.equal(cellText(shift('a', MON, '14:45', '22:45', { name: 'Chiều', templateId: 'c' }), TEMPLATES), 'Chiều');
  assert.equal(cellText(shift('a', MON, '18:45', '22:45', { name: 'Tối', templateId: 't' }), TEMPLATES), '18:45 – 22:45');
  assert.equal(cellText(shift('a', MON, '09:00', '17:00'), TEMPLATES), '09:00 – 17:00');
});

test('BR-34: bán thời gian mỗi ngày 4 đến 8 tiếng, trong 06:45 – 22:45', () => {
  assert.equal(hours('18:45', '21:45').error, 'Mới 3 tiếng. Mỗi ngày nhân viên bán thời gian làm từ 4 đến 8 tiếng.');
  assert.equal(hours('18:45', '22:44').error, 'Mới 3 tiếng 59 phút. Mỗi ngày nhân viên bán thời gian làm từ 4 đến 8 tiếng.');
  assert.deepEqual(hours('18:45', '22:45'), {});
  assert.match(hours('06:45', '14:46').error!, /^Cả ngày 8 tiếng 1 phút/);
  assert.match(hours('06:00', '11:00').error!, /06:45 đến 22:45/);
  const morning = [shift(LINH.id, SAT, '06:45', '12:45')];
  assert.match(hours('18:45', '22:45', { others: morning }).error!, /^Cả ngày 10 tiếng/);
  assert.equal(hours('18:45', '21:45', { person: VY, free: undefined, registering: false }).error, undefined);
});

test('chặn trùng giờ, giờ ngược, giờ gõ sai', () => {
  const own = [shift(VY.id, SAT, '06:45', '14:45')];
  const vy = (start: string, end: string) => hours(start, end, { person: VY, free: undefined, registering: false, others: own });
  assert.equal(vy('10:00', '18:00').error, 'Vy đã có ca 06:45 – 14:45, trùng giờ với ca này.');
  assert.deepEqual(vy('14:45', '22:45'), {});
  assert.equal(vy('18:00', '10:00').error, 'Giờ kết thúc phải sau giờ bắt đầu.');
  assert.equal(vy('25:00', '10:00').error, 'Nhập giờ và phút, ví dụ 17:00.');
});

test('ngoài giờ rảnh thì cảnh báo, vẫn cho xếp', () => {
  assert.equal(hours('16:45', '22:45').warning, 'Linh chỉ rảnh từ 17:00. Vẫn xếp được, nhưng hãy hỏi Linh trước.');
  const morning = { ...FREE, start: '06:45', end: '12:00' };
  assert.match(hours('08:00', '14:00', { free: morning }).warning!, /chỉ rảnh đến 12:00/);
  assert.match(hours('06:45', '14:45', { free: { ...FREE, start: '08:00', end: '12:00' } }).warning!, /chỉ rảnh 08:00 – 12:00/);
  assert.match(hours('18:45', '22:45', { free: undefined }).warning!, /Linh chưa đăng ký giờ rảnh ngày này/);
  // Chưa ai đăng ký tuần đó thì không nhắc từng người.
  assert.deepEqual(hours('18:45', '22:45', { free: undefined, registering: false }), {});
});

test('ca gợi ý theo giờ rảnh và chỗ đang thiếu', () => {
  const linh = offered(TEMPLATES, LINH, FREE);
  assert.deepEqual(linh.map((t) => t.name), ['Tối', 'Chiều tối']);
  const gap = { templateId: EVENING.id, date: SAT, start: '18:45', end: '22:45', have: 3, need: 4 };
  assert.equal(suggest(linh, [gap])?.name, 'Tối');
  assert.equal(suggest(offered(TEMPLATES, VY), [gap])?.name, 'Tối');
  assert.equal(suggest(offered(TEMPLATES, VY), [])?.name, 'Sáng');
  assert.equal(suggest([], [gap]), undefined);
});

test('US-SHF-01: kiểm ca mẫu', () => {
  const draft = { name: 'Tối', kind: 'SHORT' as const, start: '18:45', end: '22:45', weekday: '', weekend: '' };
  const wrong = (over: object, others: string[] = []) => checkTemplate({ ...draft, ...over }, others);
  assert.deepEqual(wrong({}), {});
  assert.equal(wrong({ start: '18:46' }).end, 'Ca ngắn dài từ 4 đến 8 tiếng, ca này mới 3 tiếng 59 phút');
  assert.equal(wrong({ start: '06:45', end: '14:46' }).end, 'Ca ngắn dài từ 4 đến 8 tiếng, ca này 8 tiếng 1 phút');
  assert.equal(wrong({ start: '14:45', end: '06:45' }).end, 'Giờ kết thúc phải sau giờ bắt đầu');
  assert.equal(wrong({ name: ' ' }).name, 'Hãy nhập tên ca');
  assert.equal(wrong({ name: 'tối' }, ['Tối']).name, 'Đã có ca mẫu tên này');
  assert.deepEqual(wrong({ kind: 'MAIN', weekday: '0', weekend: '3' }), { weekday: 'Cần ít nhất 1 người' });
});

test('độ dài ca đọc được', () => {
  assert.equal(duration('16:45', '22:45'), '6 tiếng');
  assert.equal(duration('08:00', '12:30'), '4 tiếng 30 phút');
});

test('đăng ký giờ rảnh: mở tới hết thứ Bảy trước tuần đó, chưa ai gửi thì không hiện', () => {
  const people = [LINH, VY, person('Hoàng Gia Huy', 'part')];
  const free = [FREE, { ...FREE, employeeId: VY.id }];
  assert.equal(registration(people, free, MON, '2026-12-25'), 'Đăng ký giờ rảnh mở đến hết T7 26/12. 2/3 nhân viên đã gửi, Hoàng Gia Huy chưa gửi.');
  assert.equal(registration(people, free, MON, '2026-12-27'), null);
  assert.equal(registration(people, free, MON, '2026-12-20'), null);
  assert.equal(registration(people, [], MON, '2026-12-25'), null);
});

test('dữ liệu giả: tuần sau còn nháp, công bố xong thì Giao việc thấy ca', async () => {
  const viewer = { id: 'u2', name: 'Ngô Thanh Tùng', roles: ['manager' as const], places: [] };
  const shifts = createMockShifts(() => NOW);
  const tasks = createMockTasks(() => viewer, () => NOW, 0, shifts.published);
  const { service } = shifts;
  const board = () => tasks.service.board('ch1', MON);
  assert.equal((await board()).published, false);

  const week = await service.week('ch1', MON);
  const gaps = findGaps(week.templates, week.shifts, MON);
  assert.deepEqual(gaps.map(gapText), ['T7 02 từ 18:45 đến 22:45 thiếu 1 người (3/4)']);
  await assert.rejects(service.publish('ch1', MON, ''), { code: 'REASON_REQUIRED' });
  await service.publish('ch1', MON, 'Long nghỉ phép');
  assert.equal((await board()).published, true);
  assert.equal((await service.week('ch1', MON)).understaffReason, 'Long nghỉ phép');

  const vy = week.people.find((p) => p.name === 'Phạm Thảo Vy')!.id;
  const day = '2026-12-29';
  await tasks.service.add('ch1', { assigneeId: vy, days: [day], dueTime: '10:00', title: 'Thử', note: '', photoRequired: false });
  const own = (await service.week('ch1', MON)).shifts.find((s) => s.employeeId === vy && s.date === day)!;
  await assert.rejects(service.add('ch1', vy, [day], { start: '10:00', end: '18:00' }, ''), { code: 'SHIFT_OVERLAP' });
  await service.change(own.id, { start: '14:45', end: '22:45' }, 'Đổi ca');
  assert.equal((await board()).tasks.find((t) => t.title === 'Thử')!.shiftEndsAt, null, 'hạn ngoài ca mới');
  await service.remove(own.id, '');
  assert.equal((await board()).shifts.some((s) => s.id === own.id), false);
});

test('dữ liệu giả: chép tuần trước chỉ lấp ô trống', async () => {
  const { service } = createMockShifts(() => NOW);
  const later = '2027-01-04';
  const first = await service.copy('ch1', later);
  assert.ok(first.copied > 30);
  assert.deepEqual(await service.copy('ch1', later), { copied: 0, skipped: 0 });
  await assert.rejects(service.copy('ch1', '2026-12-21'), { code: 'ALREADY_PUBLISHED' });
});

test('US-SHF-03 AC4: mỗi ngày cần rảnh ít nhất 4 tiếng', () => {
  assert.equal(checkFree('13:00', '15:30'), 'Mới 2 tiếng 30 phút. Mỗi ngày cần rảnh ít nhất 4 tiếng.');
  assert.equal(checkFree('13:00', '16:59'), 'Mới 3 tiếng 59 phút. Mỗi ngày cần rảnh ít nhất 4 tiếng.');
  assert.equal(checkFree('13:00', '17:00'), '');
  assert.equal(checkFree('9:00', '13:00'), '');
  assert.equal(checkFree('19:00', '13:00'), 'Giờ kết thúc phải sau giờ bắt đầu.');
  assert.equal(checkFree('13:00', ''), 'Nhập giờ và phút, ví dụ 13:00.');
});

test('chọn ca có sẵn, cả ngày hoặc giờ riêng', () => {
  const choices = freeChoices([{ name: 'Sáng', start: '06:45', end: '14:45' }]);
  assert.deepEqual(choices.map((c) => c.name), ['Cả ngày', 'Sáng']);
  assert.equal(freeChoice(choices, { start: '06:45', end: '22:45' }), 'Cả ngày');
  assert.equal(freeChoice(choices, { start: '06:45', end: '14:45' }), 'Sáng');
  assert.equal(freeChoice(choices, { start: '13:00', end: '19:00' }), 'Giờ riêng');
  assert.equal(freeChoices([{ name: 'Sáng', start: '06:45', end: '14:45' }, { name: 'Sáng', start: '07:00', end: '15:00' }]).length, 2);
  assert.equal(freeText({ start: '06:45', end: '12:00' }), '06:45 – 12:00 · 5 tiếng 15');
});

test('sửa một ngày rồi chữ trên nút gửi đổi theo', () => {
  const mon = { date: MON, start: '06:45', end: '14:45' };
  const sat = { date: SAT, start: '17:00', end: '22:45' };
  assert.deepEqual(setDay([sat], MON, mon), [mon, sat]);
  assert.deepEqual(setDay([mon, sat], MON, null), [sat]);
  assert.deepEqual(setDay([mon, sat], SAT, { ...sat, start: '18:00' })[1].start, '18:00');
  assert.deepEqual(sendLabel([], []), { label: 'Thêm ít nhất một ngày', ready: false });
  assert.deepEqual(sendLabel([mon, sat], []), { label: 'Gửi đăng ký · 2 ngày', ready: true });
  assert.deepEqual(sendLabel([mon, sat], [mon, sat]), { label: 'Cập nhật đăng ký', ready: false });
  assert.deepEqual(sendLabel([mon], [mon, sat]), { label: 'Cập nhật đăng ký · 1 ngày', ready: true });
  assert.deepEqual(sendLabel([], [mon]), { label: 'Rút đăng ký', ready: true });
});

test('M-10: ca chính ghi tên, ca khác ghi số tiếng, cộng giờ cả tuần', () => {
  assert.equal(ownText({ name: 'Sáng', start: '06:45', end: '14:45' }), 'Sáng 06:45 – 14:45');
  assert.equal(ownText({ name: null, start: '14:45', end: '18:45' }), '14:45 – 18:45 · 4 tiếng');
  assert.equal(ownHours([{ start: '06:45', end: '14:45' }, { start: '14:45', end: '19:15' }]), '12,5');
});

test('dữ liệu giả: nhân viên chỉ thấy lịch đã công bố của mình', async () => {
  const { service } = createMockShifts(() => NOW, 0, as(USERS.vy));
  assert.deepEqual(await service.mine(MON), { published: [], shifts: [], changes: [] });
  await service.publish('ch1', MON, 'Đang tuyển');
  const week = await service.mine(MON);
  assert.deepEqual(week.published, ['ch1']);
  assert.equal(week.shifts.length, 6);
  assert.deepEqual([week.shifts[0].name, week.shifts[0].start], ['Sáng', '06:45']);
});

test('dữ liệu giả: gửi giờ rảnh thì Quản lý thấy, Chủ nhật thì khóa', async () => {
  let now = NOW;
  const { service } = createMockShifts(() => now, 0, as(USERS.vy));
  const opened = await service.registration();
  assert.deepEqual([opened.weekStart, opened.lastDay, opened.open], [MON, '2026-12-26', true]);
  const day = { date: '2026-12-29', start: '13:00', end: '19:00' };
  await service.register(MON, [day]);
  assert.deepEqual((await service.registration()).days, [day]);
  const seen = (await service.week('ch1', MON)).availability.filter((a) => a.employeeId === 'e3');
  assert.deepEqual(seen, [{ employeeId: 'e3', ...day }]);
  now = Date.parse('2026-12-27T00:00:00+07:00');
  await assert.rejects(service.register(MON, []), { code: 'REGISTRATION_CLOSED' });
  assert.deepEqual((await service.registration()).days, [day]);
  await assert.rejects(createMockShifts(() => NOW, 0, as(USERS.ha)).service.registration(), { status: 403 });
});
