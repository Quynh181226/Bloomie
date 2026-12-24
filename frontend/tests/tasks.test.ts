import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addDays,
  boardCell,
  canAssign,
  checkTask,
  counterGroups,
  dayOf,
  daysToGive,
  dueLabel,
  formatTimeTyping,
  mondayOf,
  repeatDays,
  searchTasks,
  shiftGroups,
  splitMine,
  stateOf,
  suggestTime,
  timeOf,
  unmannedGroups,
  weekHours,
} from '../src/features/tasks/rules.ts';
import type { OwnTask, Task, WorkShift } from '../src/features/tasks/types.ts';
import { createMockTasks } from '../src/mocks/tasks.ts';

/** Giờ Việt Nam. */
const at = (day: string, time: string) => Date.parse(`${day}T${time}:00+07:00`);
const iso = (day: string, time: string) => new Date(at(day, time)).toISOString();
const TUE = '2026-12-22';
const NOW = at(TUE, '10:00');

const shift = (id: string, employeeId: string, date: string, name: string | null, start: string, end: string): WorkShift => ({
  id, employeeId, date, name, start, end,
});
const task = (over: Partial<Task> = {}): Task => ({
  id: 't1',
  assigneeId: 'vy',
  date: TUE,
  title: 'Kiểm tester kem nền',
  note: '',
  dueAt: iso(TUE, '12:00'),
  shiftEndsAt: iso(TUE, '14:45'),
  photoRequired: false,
  hasPhoto: false,
  doneAt: null,
  returnNote: null,
  ...over,
});
const SHIFTS = [
  shift('s1', 'vy', TUE, 'Sáng', '06:45', '14:45'),
  shift('s2', 'minh', TUE, 'Sáng', '06:45', '14:45'),
  shift('s3', 'long', TUE, 'Chiều', '14:45', '22:45'),
  shift('s4', 'vy', '2026-12-24', 'Sáng', '06:45', '14:45'),
  shift('s5', 'vy', '2026-12-26', null, '09:00', '13:00'),
];

test('ngày giờ tính theo giờ Việt Nam, tuần bắt đầu từ thứ Hai', () => {
  assert.equal(dayOf('2026-12-21T18:30:00Z'), TUE);
  assert.equal(timeOf('2026-12-21T18:30:00Z'), '01:30');
  assert.equal(mondayOf(TUE), '2026-12-21');
  assert.equal(mondayOf('2026-12-27'), '2026-12-21');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('trạng thái việc: đang làm, quá hạn, hết ca chưa làm, đúng hạn, trễ hạn, chưa có người làm', () => {
  assert.equal(stateOf(task(), NOW), 'doing');
  assert.equal(stateOf(task({ date: '2026-12-24', dueAt: iso('2026-12-24', '12:00') }), NOW), 'given');
  assert.equal(stateOf(task(), at(TUE, '12:01')), 'overdue');
  assert.equal(stateOf(task(), at(TUE, '14:45')), 'missed');
  assert.equal(stateOf(task({ doneAt: iso(TUE, '12:00') }), NOW), 'onTime');
  assert.equal(stateOf(task({ doneAt: iso(TUE, '12:01') }), NOW), 'late');
  assert.equal(stateOf(task({ shiftEndsAt: null }), NOW), 'unmanned');
});

test('hôm nay chia theo ca, đếm việc đã xong', () => {
  const tasks = [
    task({ doneAt: iso(TUE, '09:48') }),
    task({ id: 't2', assigneeId: 'minh' }),
    task({ id: 't3', assigneeId: 'long', dueAt: iso(TUE, '22:00'), shiftEndsAt: iso(TUE, '22:45') }),
    task({ id: 't4', shiftEndsAt: null }),
  ];
  const groups = shiftGroups(SHIFTS, tasks, TUE, NOW);
  assert.deepEqual(groups.map((g) => [g.title, g.phase, g.done, g.tasks.length]), [
    ['Ca sáng 06:45 – 14:45', 'during', 1, 2],
    ['Ca chiều 14:45 – 22:45', 'before', 0, 1],
  ]);
  assert.equal(shiftGroups(SHIFTS, tasks, TUE, at(TUE, '15:00'))[0].phase, 'after');
});

test('ô trong lưới tuần: có việc, có ca chưa giao, ca lẻ, không có ca, việc không còn người làm', () => {
  const cell = (id: string, day: string, tasks: Task[] = [], today = TUE) => boardCell(SHIFTS, tasks, id, day, today);
  assert.deepEqual(cell('vy', TUE, [task(), task({ id: 't2' })]), { label: 'Sáng · 2 việc', kind: 'given' });
  assert.deepEqual(cell('vy', '2026-12-24'), { label: 'Sáng · chưa giao', kind: 'open' });
  assert.deepEqual(cell('vy', '2026-12-26'), { label: '09:00 · chưa giao', kind: 'open' });
  assert.deepEqual(cell('vy', '2026-12-25'), { label: '–', kind: 'none' });
  assert.deepEqual(cell('vy', TUE, [], '2026-12-23'), { label: 'Sáng', kind: 'past' }, 'ngày đã qua thì không nhắc giao nữa');
  assert.equal(weekHours(SHIFTS, 'vy'), 20);
  const lost = task({ date: '2026-12-25', shiftEndsAt: null });
  assert.deepEqual(cell('vy', '2026-12-25', [lost]), { label: '1 việc chờ', kind: 'unmanned' });
});

test('việc mất người làm: gợi ý người có ca hợp giờ và chưa có việc hôm đó', () => {
  const lost = [task({ assigneeId: 'thao', shiftEndsAt: null }), task({ id: 't2', assigneeId: 'thao', dueAt: iso(TUE, '14:00'), shiftEndsAt: null })];
  const [group] = unmannedGroups(lost, SHIFTS, [task(), ...lost], NOW);
  assert.equal(group.tasks.length, 2);
  assert.equal(group.substitute, 'minh');
  assert.equal(unmannedGroups(lost, SHIFTS, [task(), task({ id: 't5', assigneeId: 'minh' })], NOW)[0].substitute, null);
  assert.equal(unmannedGroups(lost, SHIFTS, [], at(TUE, '13:00'))[0].substitute, null, 'có việc đã qua hạn thì phải tự chọn');
});

test('ngày giao được: ngày người đó có ca và chưa hết ca; lặp lại trong tuần', () => {
  assert.deepEqual(daysToGive(SHIFTS, 'vy', NOW).map((d) => d.date), [TUE, '2026-12-24', '2026-12-26']);
  assert.equal(daysToGive(SHIFTS, 'vy', NOW)[0].label, 'Thứ Ba 22/12 · Sáng 06:45 – 14:45');
  assert.deepEqual(daysToGive(SHIFTS, 'vy', at(TUE, '14:45')).map((d) => d.date), ['2026-12-24', '2026-12-26']);
  assert.deepEqual(repeatDays(SHIFTS, 'vy', '2026-12-24'), ['2026-12-24', '2026-12-26']);
});

test('kiểm việc trước khi giao: thiếu nội dung, chưa chọn người, hạn ngoài giờ ca, hạn đã qua', () => {
  const draft = { title: 'Lau kệ', assigneeId: 'vy', date: TUE, time: '12:00' };
  assert.deepEqual(checkTask(draft, SHIFTS, NOW), {});
  assert.deepEqual(checkTask({ title: ' ', assigneeId: null, date: null, time: '' }, SHIFTS, NOW), {
    title: 'Hãy nhập nội dung việc',
    assigneeId: 'Hãy chọn người làm',
  });
  assert.deepEqual(checkTask({ ...draft, date: null }, SHIFTS, NOW), { date: 'Hãy chọn ngày làm' });
  assert.deepEqual(checkTask({ ...draft, time: '15:00' }, SHIFTS, NOW), { time: 'Ca làm 06:45 – 14:45, chọn hạn trong giờ đó' });
  assert.deepEqual(checkTask({ ...draft, time: '09:30' }, SHIFTS, NOW), { time: 'Giờ này đã qua' });
  assert.deepEqual(checkTask({ ...draft, time: '25:00' }, SHIFTS, NOW), { time: 'Nhập giờ và phút, ví dụ 17:00' });
});

test('gõ giờ tự thêm dấu hai chấm', () => {
  assert.equal(formatTimeTyping('17'), '17');
  assert.equal(formatTimeTyping('1730'), '17:30');
  assert.equal(formatTimeTyping('17:3'), '17:3');
  assert.equal(formatTimeTyping('930'), '9:30');
});

test('tìm việc theo chữ, người làm và trạng thái', () => {
  const tasks = [task(), task({ id: 't2', assigneeId: 'minh', title: 'Dọn phòng thử đồ', doneAt: iso(TUE, '09:00') })];
  const ids = (text: string, person: string, status: Parameters<typeof searchTasks>[1]['status']) =>
    searchTasks(tasks, { text, person, status }, NOW).map((t) => t.id);
  assert.deepEqual(ids('phong thu', 'all', 'all'), ['t2']);
  assert.deepEqual(ids('', 'vy', 'all'), ['t1']);
  assert.deepEqual(ids('', 'all', 'onTime'), ['t2']);
});

test('việc của tôi: hôm nay gồm cả việc quá hạn từ hôm trước', () => {
  const own = (id: string, day: string, doneAt: string | null = null): OwnTask => ({
    id, date: day, title: id, note: '', dueAt: iso(day, '12:00'), photoRequired: false, hasPhoto: false, doneAt, returnNote: null,
    assignerName: 'Ngô Thanh Tùng',
  });
  const mine = [own('mai', '2026-12-23'), own('nay', TUE), own('qua', '2026-12-21'), own('xong', TUE, iso(TUE, '09:00'))];
  const split = splitMine(mine, NOW);
  assert.deepEqual(split.today.map((t) => t.id), ['qua', 'nay']);
  assert.deepEqual(split.upcoming.map((t) => t.id), ['mai']);
  assert.deepEqual(split.done.map((t) => t.id), ['xong']);
  assert.equal(dueLabel(iso(TUE, '12:00'), NOW), 'Hạn hôm nay 12:00');
  assert.equal(dueLabel(iso('2026-12-23', '10:00'), NOW), 'Hạn T4 23/12 10:00');
  assert.equal(dueLabel(iso('2026-12-21', '18:00'), NOW), 'Hạn T2 21/12 18:00, trễ 16 giờ');
  assert.equal(dueLabel(iso(TUE, '09:40'), NOW), 'Hạn hôm nay 09:40, trễ 20 phút');
  assert.equal(dueLabel(iso('2026-12-19', '10:00'), NOW), 'Hạn T7 19/12 10:00, trễ 3 ngày');
});

test('máy quầy: mỗi người một thẻ, mở sẵn ca đang làm', () => {
  const board = {
    people: [{ id: 'vy', name: 'Phạm Thảo Vy' }, { id: 'minh', name: 'Trần Minh Anh' }, { id: 'long', name: 'Vũ Hoàng Long' }],
    shifts: SHIFTS.filter((s) => s.date === TUE),
    tasks: [task({ doneAt: iso(TUE, '09:00') }), task({ id: 't2' }), task({ id: 't3', assigneeId: 'long', shiftEndsAt: iso(TUE, '22:45') })],
  };
  const { groups, current } = counterGroups(board, NOW);
  assert.equal(current, groups[0].key);
  // Người có ca mà chưa được giao việc thì không có thẻ.
  assert.deepEqual(groups[0].people.map((p) => [p.name, p.done, p.tasks.length]), [['Phạm Thảo Vy', 1, 2]]);
  const mai = shift('m', 'mai', TUE, null, '09:00', '13:00');
  const mixed = counterGroups({ ...board, shifts: [...board.shifts, mai] }, NOW);
  assert.equal(mixed.current, groups[0].key, 'ca lẻ chưa có việc không che ca đang có việc');
  const evening = counterGroups(board, at(TUE, '16:00'));
  assert.equal(evening.current, evening.groups[1].key);
  assert.equal(counterGroups(board, at(TUE, '05:00')).current, groups[0].key);
  assert.equal(counterGroups({ ...board, shifts: [], tasks: [] }, NOW).current, null);
});

test('chỉ Quản lý giao việc, Chủ xem', () => {
  assert.equal(canAssign(['manager']), true);
  assert.equal(canAssign(['owner']), false);
  assert.equal(canAssign(['owner', 'manager']), true);
});

test('dữ liệu giả: giao, tích bằng đúng người, trả lại, bỏ', async () => {
  const viewer = { id: 'u2', name: 'Ngô Thanh Tùng', roles: ['manager' as const], places: [] };
  const tasks = createMockTasks(() => viewer, () => NOW);
  const week = await tasks.service.board('ch1', '2026-12-21');
  assert.equal(week.published, true);
  const vy = week.people.find((p) => p.name === 'Phạm Thảo Vy')!.id;
  const body = { assigneeId: vy, days: [TUE], dueTime: '12:00', title: 'Thử', note: '', photoRequired: true };
  await tasks.service.add('ch1', body);
  const find = async () => (await tasks.service.all('ch1')).tasks.find((t) => t.title === 'Thử');
  const { id } = (await find())!;
  await assert.rejects(tasks.finish(id, vy), { code: 'PHOTO_REQUIRED' });
  await assert.rejects(tasks.finish(id, 'người khác', 'data:'), { code: 'NOT_YOUR_TASK' });
  await tasks.finish(id, vy, 'data:image/jpeg;base64,AA==');
  assert.equal(await tasks.service.photo(id), 'data:image/jpeg;base64,AA==');
  await tasks.service.giveBack(id, { reason: 'Mờ quá', date: TUE, dueTime: '14:00' });
  assert.deepEqual([(await find())!.doneAt, (await find())!.hasPhoto, (await find())!.returnNote], [null, false, 'Mờ quá']);
  await tasks.service.cancel(id);
  assert.equal(await find(), undefined);
  assert.equal((await tasks.service.board('ch1', '2027-01-11')).published, false);
  await assert.rejects(tasks.service.add('ch1', { ...body, days: ['2027-01-12'] }), { code: 'NO_SHIFT' });
});

test('hạn điền sẵn theo phần của ca, giờ đã qua thì lấy lúc hết ca', () => {
  const early = at(TUE, '06:00');
  assert.equal(suggestTime(SHIFTS, 'vy', TUE, early, 'START'), '07:45');
  assert.equal(suggestTime(SHIFTS, 'vy', TUE, early, 'DURING'), '11:00');
  assert.equal(suggestTime(SHIFTS, 'vy', TUE, early), '14:45');
  assert.equal(suggestTime(SHIFTS, 'vy', TUE, NOW, 'START'), '14:45');
  assert.equal(suggestTime(SHIFTS, 'vy', '2026-12-25', NOW), '');
});
