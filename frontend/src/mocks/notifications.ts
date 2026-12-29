import type { Notification, NotificationsService } from '../features/notifications/types.ts';
import { addDays, dayMonth, dayOf, mondayOf } from '../features/tasks/rules.ts';

/** Báo cho một người, giống sự kiện của server. Người vừa làm việc đó thì không báo. */
export type Tell = (userId: string, type: string, title: string, deepLink: string) => void;

/** DỮ LIỆU GIẢ: Vy (u3) có sẵn thông báo lịch tuần này như khung M-70, còn lại sinh ra khi bấm thử. */
export function createMockNotifications(viewer: () => { id: string } | null, now: () => number = Date.now, delay = 0) {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const monday = mondayOf(dayOf(now()));
  const sent = new Date(`${addDays(monday, -1)}T18:20:00+07:00`).toISOString();
  let nextId = 2;
  let all: (Notification & { userId: string })[] = [
    {
      id: 'n1', userId: 'u3', type: 'SchedulePublished', title: `Lịch tuần ${dayMonth(monday)} đã công bố`,
      deepLink: `/app/schedule?day=${monday}`, readAt: sent, createdAt: sent,
    },
  ];

  const tell: Tell = (userId, type, title, deepLink) => {
    if (userId === viewer()?.id) return;
    const same = (n: (typeof all)[number]) => n.userId === userId && n.title === title && n.deepLink === deepLink && !n.readAt;
    all = [
      { id: `n${nextId++}`, userId, type, title, deepLink, readAt: null, createdAt: new Date(now()).toISOString() },
      ...all.filter((n) => !same(n)),
    ];
  };
  const service: NotificationsService = {
    async mine() {
      await wait();
      const notifications = all.filter((n) => n.userId === viewer()?.id).map(({ userId: _, ...n }) => n);
      return { unread: notifications.filter((n) => !n.readAt).length, notifications };
    },
    async read(id) {
      await wait();
      all = all.map((n) => (n.id === id ? { ...n, readAt: n.readAt ?? new Date(now()).toISOString() } : n));
    },
  };
  return { service, tell };
}
