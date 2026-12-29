import type { User } from '../features/auth/types.ts';
import { addDays, dayMonth, dayOf, mondayOf, shortDay, stateOf, timeOf, weekOf } from '../features/tasks/rules.ts';
import type { CounterBoard, Task, TasksService, Template } from '../features/tasks/types.ts';
import { ApiError } from '../lib/api.ts';
import type { Tell } from './notifications.ts';
import { createMockShifts, type MockShifts } from './shifts.ts';
import { FIGMA_STAFF } from './staff.ts';

/** DỮ LIỆU GIẢ: việc và việc mẫu theo khung W-80 trên Figma, lịch lấy ở `shifts.ts`. Tải lại trang là về ban đầu. */
/** Hôm nay ở Cửa hàng 1. Có giờ xong thì chỉ tính là xong khi đã tới giờ đó. */
const TODAY: [id: string, title: string, due: string, photo: boolean, done?: string][] = [
  ['e3', 'Kiểm tester kem nền, thay cây hết', '10:00', true, '09:48'],
  ['e3', 'Dán lại tem giá kệ áo thun', '12:00', false],
  ['e3', 'Dọn phòng thử đồ', '14:30', true],
  ['e4', 'Đếm tiền đầu ca', '07:30', false, '07:05'],
  ['e4', 'Bày kệ son mới về', '11:00', false, '11:20'],
  ['e5', 'Kiểm hàng trả từ website', '17:00', false],
  ['e6', 'Lau kệ, tắt đèn trưng bày', '22:30', true],
];
const TEMPLATES: Omit<Template, 'id'>[] = [
  { content: 'Kiểm máy in hóa đơn', part: 'START', photoRequired: false },
  { content: 'Đếm tiền đầu ca', part: 'START', photoRequired: false },
  { content: 'Bật đèn, mở nhạc', part: 'START', photoRequired: false },
  { content: 'Kiểm tester kem nền, thay cây hết', part: 'DURING', photoRequired: true },
  { content: 'Dọn phòng thử đồ', part: 'DURING', photoRequired: true },
  { content: 'Dán tem giá hàng mới', part: 'DURING', photoRequired: false },
  { content: 'Lau kệ, tắt đèn trưng bày', part: 'END', photoRequired: true },
  { content: 'Đổ rác', part: 'END', photoRequired: false },
];
const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270"><rect width="480" height="270" fill="#E7E8EC"/><path d="M60 200h360M90 200v-90h60v90M190 200v-120h60v120M290 200v-70h60v70" stroke="#5E6684" stroke-width="6" fill="none"/></svg>',
)}`;

const instant = (day: string, time: string) => new Date(`${day}T${time}:00+07:00`).toISOString();
const refuse = (status: number, code: string, detail: string) => new ApiError(status, { code, detail });
const placeOf = (employeeId: string) => FIGMA_STAFF.find((e) => e.id === employeeId)!.place.id;

type Stored = Omit<Task, 'shiftEndsAt' | 'hasPhoto'> & { placeId: string; photo: string | null };

export function createMockTasks(
  viewer: () => User | null,
  now: () => number = Date.now,
  delay = 0,
  published: MockShifts['published'] = createMockShifts(now).published,
  tell: Tell = () => {},
) {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const today = dayOf(now());
  const thisWeek = mondayOf(today);
  /** Ca có trùm giờ hạn; không đưa giờ thì lấy ca đầu tiên của ngày. */
  const shiftOf = (id: string, day: string, time?: string) =>
    published(placeOf(id), mondayOf(day))?.shifts.find(
      (s) => s.employeeId === id && s.date === day && (!time || (s.start <= time && time <= s.end)),
    );
  let nextId = 1;
  let tasks: Stored[] = [];
  let templates: Template[] = TEMPLATES.map((t, i) => ({ ...t, id: `m${i + 1}` }));

  function put(assigneeId: string, date: string, time: string, title: string, photoRequired: boolean, done?: string) {
    if (!shiftOf(assigneeId, date, time)) return;
    const doneAt = done && Date.parse(instant(date, done)) <= now() ? instant(date, done) : null;
    tasks.push({
      id: `v${nextId++}`,
      placeId: placeOf(assigneeId),
      assigneeId,
      date,
      title,
      note: '',
      dueAt: instant(date, time),
      photoRequired,
      photo: doneAt && photoRequired ? PHOTO : null,
      doneAt,
      returnNote: null,
    });
  }
  for (const [id, title, due, photo, done] of TODAY) put(id, today, due, title, photo, done);
  put('e3', addDays(today, -1), '14:00', 'Dán lại tem giá kệ son', false);
  put('e4', addDays(today, -1), '14:00', 'Kiểm hàng gần hết hạn', false, '13:40');
  put('e3', addDays(today, 1), '10:00', 'Bày kệ khăn mới về', false);

  const show = ({ placeId: _, photo, ...task }: Stored): Task => {
    const shift = shiftOf(task.assigneeId, task.date, timeOf(task.dueAt));
    return { ...task, hasPhoto: photo !== null, shiftEndsAt: shift ? instant(shift.date, shift.end) : null };
  };
  const peopleAt = (placeId: string) =>
    FIGMA_STAFF.filter((e) => e.place.id === placeId && e.role !== 'owner').map(({ id, userId, name, employment, working }) => ({
      id, userId, name, employment, working,
    }));
  const nameOf = (id: string) => FIGMA_STAFF.find((e) => e.id === id)!.name;

  function find(id: string) {
    const task = tasks.find((t) => t.id === id);
    if (!task) throw refuse(404, 'NOT_FOUND', 'Việc này không còn nữa. Bạn tải lại trang nhé.');
    return task;
  }
  const update = (id: string, change: Partial<Stored>) => {
    tasks = tasks.map((t) => (t.id === id ? { ...t, ...change } : t));
  };

  function dueIn(assigneeId: string, day: string, time: string) {
    const shift = shiftOf(assigneeId, day);
    if (!shift) throw refuse(422, 'NO_SHIFT', `${nameOf(assigneeId)} không có ca ngày ${dayMonth(day)} trong lịch đã công bố.`);
    if (!shiftOf(assigneeId, day, time))
      throw refuse(422, 'DUE_OUTSIDE_SHIFT', `${nameOf(assigneeId)} làm ${shift.start} – ${shift.end} ngày ${dayMonth(day)}. Chọn hạn trong giờ đó.`);
    if (Date.parse(instant(day, time)) <= now()) throw refuse(422, 'DUE_PASSED', 'Hạn này đã qua, bạn chọn giờ khác.');
    return instant(day, time);
  }

  const dayText = (day: string) => `${shortDay(day)} ${dayMonth(day)}`;
  /** Báo người làm như server. Nhiều ngày thì mở danh sách việc. */
  function notify(task: Pick<Stored, 'id' | 'assigneeId'>, type: string, title: string, list = false) {
    const { userId } = FIGMA_STAFF.find((e) => e.id === task.assigneeId)!;
    tell(userId, type, title, list ? '/app/tasks' : `/app/tasks/${task.id}`);
  }

  async function finish(id: string, employeeId: string | undefined, photo?: string) {
    await wait();
    const task = find(id);
    if (task.assigneeId !== employeeId)
      throw refuse(403, 'NOT_YOUR_TASK', 'Việc này giao cho người khác. Làm thay thì nhờ Quản lý đổi người.');
    if (task.doneAt) return;
    if (task.photoRequired && !photo) throw refuse(422, 'PHOTO_REQUIRED', 'Việc này cần ảnh mới tích được.');
    update(id, { doneAt: new Date(now()).toISOString(), photo: photo ?? null });
  }

  const me = () => FIGMA_STAFF.find((e) => e.userId === viewer()?.id);

  const service: TasksService = {
    async board(placeId, monday) {
      await wait();
      const here = tasks.filter((t) => t.placeId === placeId).map(show);
      const days = weekOf(monday);
      const week = published(placeId, monday);
      return {
        published: !!week,
        publishedAt: week?.publishedAt ?? null,
        people: peopleAt(placeId),
        shifts: week?.shifts ?? [],
        tasks: here.filter((t) => days.includes(t.date)),
        leftover: here.filter((t) => ['missed', 'unmanned'].includes(stateOf(t, now()))),
      };
    },
    async all(placeId) {
      await wait();
      const here = tasks.filter((t) => t.placeId === placeId).map(show);
      return { people: peopleAt(placeId), tasks: here.sort((a, b) => Date.parse(b.dueAt) - Date.parse(a.dueAt)) };
    },
    async add(placeId, { days, dueTime, ...rest }) {
      await wait();
      const made = days.map((date) => ({ date, dueAt: dueIn(rest.assigneeId, date, dueTime) }));
      for (const day of made) tasks.push({ ...rest, ...day, id: `v${nextId++}`, placeId, photo: null, doneAt: null, returnNote: null });
      const last = tasks.at(-1)!;
      const when = days.length > 1 ? `${days.length} ngày từ ${dayText(days[0])}` : `hạn ${dueTime} ${dayText(days[0])}`;
      notify(last, 'TaskAssigned', `Việc mới: ${rest.title}, ${when}`, days.length > 1);
    },
    async change(id, { date, dueTime, ...rest }) {
      await wait();
      const task = find(id);
      if (task.doneAt) throw refuse(422, 'TASK_DONE', 'Việc này vừa xong rồi. Cần làm lại thì bấm Trả lại.');
      const same = rest.assigneeId === task.assigneeId && instant(date, dueTime) === task.dueAt;
      update(id, { ...rest, date, dueAt: same ? task.dueAt : dueIn(rest.assigneeId, date, dueTime) });
      if (same) return;
      const when = `${dueTime} ${dayText(date)}`;
      if (rest.assigneeId === task.assigneeId) notify(task, 'TaskMoved', `Việc ${rest.title} đổi hạn thành ${when}`);
      else {
        notify(task, 'TaskReassigned', `Việc ${task.title} ngày ${dayText(task.date)} đã chuyển cho người khác`, true);
        notify({ id, assigneeId: rest.assigneeId }, 'TaskAssigned', `Việc mới: ${rest.title}, hạn ${when}`);
      }
    },
    async cancel(id) {
      await wait();
      const task = find(id);
      tasks = tasks.filter((t) => t.id !== id);
      notify(task, 'TaskCancelled', `Việc ${task.title} ngày ${dayText(task.date)} đã bỏ`, true);
    },
    async giveBack(id, { reason, date, dueTime }) {
      await wait();
      const task = find(id);
      const dueAt = dueIn(task.assigneeId, date, dueTime);
      update(id, { returnNote: reason, date, dueAt, doneAt: null, photo: null });
      notify(task, 'TaskReturned', `Việc ${task.title} cần làm lại, hạn ${dueTime} ${dayText(date)}`);
    },
    async photo(id) {
      await wait();
      return find(id).photo!;
    },
    async templates() {
      await wait();
      return templates;
    },
    async saveTemplate(_, draft, id) {
      await wait();
      if (id) templates = templates.map((t) => (t.id === id ? { ...draft, id } : t));
      else templates = [...templates, { ...draft, id: `m${nextId++}` }];
    },
    async removeTemplate(id) {
      await wait();
      templates = templates.filter((t) => t.id !== id);
    },
    async mine() {
      await wait();
      return tasks
        .filter((t) => t.assigneeId === me()?.id)
        .map(show)
        .map(({ assigneeId: _, shiftEndsAt: __, ...task }) => ({ ...task, assignerName: 'Ngô Thanh Tùng' }));
    },
    finish: (id, photo) => finish(id, me()?.id, photo),
  };

  return {
    service,
    finish,
    /** Việc hôm nay cho máy quầy đặt ở `placeId`. */
    async counter(placeId: string): Promise<CounterBoard> {
      const { people, shifts: week, tasks: own } = await service.board(placeId, thisWeek);
      return { people, shifts: week.filter((s) => s.date === today), tasks: own.filter((t) => t.date === today) };
    },
  };
}
