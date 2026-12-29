import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createNotificationsService } from '../src/features/notifications/api-service.ts';
import { badge, iconOf, timeLabel } from '../src/features/notifications/rules.ts';
import { createShiftsService } from '../src/features/shifts/api-service.ts';
import { beforeText } from '../src/features/shifts/rules.ts';
import { createApi } from '../src/lib/api.ts';
import { createMockNotifications } from '../src/mocks/notifications.ts';
import { createMockShifts } from '../src/mocks/shifts.ts';
import { createMockTasks } from '../src/mocks/tasks.ts';
import { fakeGateway, memoryVault } from './server.ts';

const NOW = Date.parse('2026-12-22T10:00:00+07:00');
const MONDAY = '2026-12-21';
const THURSDAY = '2026-12-24';

test('M-70: giờ của thông báo, hôm nay thì ghi Hôm nay, chưa đọc thì ghi rõ', () => {
  assert.equal(timeLabel({ createdAt: '2026-12-22T01:10:00Z', readAt: null }, NOW), 'Hôm nay 08:10 · Chưa đọc');
  assert.equal(timeLabel({ createdAt: '2026-12-20T11:20:00Z', readAt: '2026-12-20T12:00:00Z' }, NOW), '20/12, 18:20');
  // 23:30 ngày 21 ở Việt Nam vẫn là hôm qua.
  assert.equal(timeLabel({ createdAt: '2026-12-21T16:30:00Z', readAt: null }, NOW), '21/12, 23:30 · Chưa đọc');
});

test('M-70: việc có dấu tích, còn lại là lịch; chuông không ghi quá 99', () => {
  assert.equal(iconOf('TaskAssigned'), 'check');
  assert.equal(iconOf('ScheduleChanged'), 'calendar');
  assert.equal(iconOf('ShiftDeclined'), 'calendar');
  assert.deepEqual([badge(3), badge(99), badge(100)], ['3', '99', '99+']);
});

test('M-10: ca trước khi đổi', () => {
  assert.equal(beforeText([]), 'Nghỉ');
  assert.equal(beforeText([{ name: 'Sáng', start: '06:45', end: '14:45' }]), 'Sáng 06:45 – 14:45');
  assert.equal(
    beforeText([{ name: null, start: '06:45', end: '10:45' }, { name: null, start: '18:45', end: '22:45' }]),
    '06:45 – 10:45 · 4 tiếng, 18:45 – 22:45 · 4 tiếng',
  );
});

test('gọi đúng đường dẫn của server', async (t) => {
  const inbox = { unread: 0, notifications: [] };
  const gateway = await fakeGateway(t, ({ route }) => {
    if (route === 'POST auth/refresh') return [200, { accessToken: 'a', refreshToken: 'r' }];
    return route.startsWith('GET') ? [200, inbox] : [204];
  });
  const api = createApi(gateway.url, memoryVault('r'));
  assert.deepEqual(await createNotificationsService(api).mine(), inbox);
  await createNotificationsService(api).read('n1');
  await createShiftsService(api).answerChange('b1', THURSDAY, 'seen');
  await createShiftsService(api).answerChange('b1', THURSDAY, 'decline');
  assert.deepEqual(gateway.seen.slice(1).map((s) => s.route), [
    'GET /api/notification/v1/notifications',
    'POST /api/notification/v1/notifications/n1/read',
    'POST /api/workforce/v1/me/shift-changes/seen',
    'POST /api/workforce/v1/me/shift-changes/decline',
  ]);
  assert.deepEqual(gateway.seen.at(-1)!.body, { branchId: 'b1', date: THURSDAY });
});

test('dữ liệu giả: sửa ca thì Vy được báo, Vy không đổi được thì Quản lý được báo, ca vẫn giữ', async () => {
  let viewer = 'u2';
  const as = () => ({ id: viewer });
  const inbox = createMockNotifications(as, () => NOW);
  const { service: shifts } = createMockShifts(() => NOW, 0, as, inbox.tell);
  const own = (await shifts.week('ch1', MONDAY)).shifts.find((s) => s.employeeId === 'e3' && s.date === THURSDAY)!;
  const count = async (id: string) => {
    viewer = id;
    return (await inbox.service.mine()).notifications.length;
  };
  const before = { vy: await count('u3'), tung: await count('u2') };
  viewer = 'u2';
  await shifts.change(own.id, { start: '14:45', end: '22:45' }, 'Đổi ca với Huy');

  viewer = 'u3';
  const [notice] = (await inbox.service.mine()).notifications;
  assert.deepEqual([notice.title, notice.deepLink, notice.readAt], ['Ca của bạn T5 24/12 đã được sửa', `/app/schedule?day=${THURSDAY}`, null]);
  await inbox.service.read(notice.id);
  assert.ok((await inbox.service.mine()).notifications[0].readAt);
  const [change] = (await shifts.mine(MONDAY)).changes;
  assert.deepEqual([change.before[0].start, change.reason, change.seen, change.canDecline], ['06:45', 'Đổi ca với Huy', false, true]);
  await shifts.answerChange('ch1', THURSDAY, 'decline');
  const after = await shifts.mine(MONDAY);
  assert.deepEqual([after.changes[0].declined, after.changes[0].canDecline], [true, false]);
  assert.equal(after.shifts.find((s) => s.date === THURSDAY)!.start, '14:45');

  assert.equal(await count('u3'), before.vy + 1);
  assert.equal(await count('u2'), before.tung + 1);
  assert.equal((await inbox.service.mine()).notifications[0].title, 'Phạm Thảo Vy không làm được ca T5 24/12');
});

test('dữ liệu giả: công bố lịch và giao việc thì người làm được báo', async () => {
  let viewer = 'u2';
  const as = () => ({ id: viewer });
  const inbox = createMockNotifications(as, () => NOW);
  const shifts = createMockShifts(() => NOW, 0, as, inbox.tell);
  const tasks = createMockTasks(() => null, () => NOW, 0, shifts.published, inbox.tell);
  await shifts.service.publish('ch1', '2026-12-28', 'Đang tuyển');
  await tasks.service.add('ch1', { assigneeId: 'e3', days: [THURSDAY], dueTime: '10:00', title: 'Dán tem', note: '', photoRequired: false });
  viewer = 'u3';
  const titles = (await inbox.service.mine()).notifications.map((n) => n.title);
  assert.deepEqual(titles.slice(0, 2), ['Việc mới: Dán tem, hạn 10:00 T5 24/12', 'Lịch tuần 28/12 đã công bố']);
  viewer = 'u2';
  assert.ok((await inbox.service.mine()).notifications.every((n) => !n.title.includes('đã công bố')));
});
