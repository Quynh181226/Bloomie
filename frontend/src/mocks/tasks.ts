import type { User } from '../features/auth/types.ts';
import { addDays, dayMonth, dayOf, mondayOf, stateOf, weekOf } from '../features/tasks/rules.ts';
import type { CounterBoard, Task, TasksService, Template, WorkShift } from '../features/tasks/types.ts';
import { ApiError } from '../lib/api.ts';
import { FIGMA_STAFF } from './staff.ts';

/** DỮ LIỆU GIẢ: lịch, việc và việc mẫu theo khung W-80 trên Figma. Tải lại trang là về ban đầu. */
type Hours = [name: string | null, start: string, end: string];
const MORNING: Hours = ['Sáng', '06:45', '14:45'];
const EVENING: Hours = ['Chiều', '14:45', '22:45'];
/** Mã nhân viên trong `staff.ts` → ca, và các thứ trong tuần (0 là thứ Hai). */
const WEEK: [id: string, hours: Hours, days: number[]][] = [
  ['e3', MORNING, [0, 1, 2, 3, 4, 5]],
  ['e4', MORNING, [0, 1, 2, 4, 5, 6]],
  ['e5', EVENING, [0, 1, 2, 3, 4, 5]],
  ['e6', EVENING, [1, 2, 3, 4, 5, 6]],
  ['e7', [null, '09:00', '13:00'], [0, 2, 4]],
  ['e8', [null, '17:00', '21:00'], [1, 3, 5]],
  ['e9', MORNING, [6]],
  ['e10', EVENING, [0, 6]],
  ['e12', MORNING, [0, 1, 2, 3, 4, 5]],
  ['e13', EVENING, [0, 1, 2, 3, 4, 5]],
  ['e17', MORNING, [0, 1, 2, 3, 4, 5]],
  ['e18', EVENING, [0, 1, 2, 3, 4, 5]],
  ['e22', MORNING, [0, 1, 2, 3, 4, 5]],
];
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

export function createMockTasks(viewer: () => User | null, now: () => number = Date.now, delay = 0) {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const today = dayOf(now());
  const thisWeek = mondayOf(today);
  const shifts: WorkShift[] = [-7, 0, 7].flatMap((offset) =>
    WEEK.flatMap(([employeeId, [name, start, end], days]) =>
      days.map((n) => {
        const date = addDays(thisWeek, offset + n);
        return { id: `${employeeId}-${date}`, employeeId, date, name, start, end };
      }),
    ),
  );
  const shiftOf = (id: string, day: string) => shifts.find((s) => s.employeeId === id && s.date === day);
  let nextId = 1;
  let tasks: Stored[] = [];
  let templates: Template[] = TEMPLATES.map((t, i) => ({ ...t, id: `m${i + 1}` }));

  function put(assigneeId: string, date: string, time: string, title: string, photoRequired: boolean, done?: string) {
    if (!shiftOf(assigneeId, date)) return;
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
    const shift = shiftOf(task.assigneeId, task.date);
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
    if (time < shift.start || time > shift.end)
      throw refuse(422, 'DUE_OUTSIDE_SHIFT', `${nameOf(assigneeId)} làm ${shift.start} – ${shift.end} ngày ${dayMonth(day)}. Chọn hạn trong giờ đó.`);
    if (Date.parse(instant(day, time)) <= now()) throw refuse(422, 'DUE_PASSED', 'Hạn này đã qua, bạn chọn giờ khác.');
    return instant(day, time);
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
      const own = shifts.filter((s) => placeOf(s.employeeId) === placeId && days.includes(s.date));
      return {
        published: own.length > 0,
        publishedAt: own.length ? instant(addDays(monday, -1), '18:20') : null,
        people: peopleAt(placeId),
        shifts: own,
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
    },
    async change(id, { date, dueTime, ...rest }) {
      await wait();
      const task = find(id);
      if (task.doneAt) throw refuse(422, 'TASK_DONE', 'Việc này vừa xong rồi. Cần làm lại thì bấm Trả lại.');
      const same = rest.assigneeId === task.assigneeId && instant(date, dueTime) === task.dueAt;
      update(id, { ...rest, date, dueAt: same ? task.dueAt : dueIn(rest.assigneeId, date, dueTime) });
    },
    async cancel(id) {
      await wait();
      find(id);
      tasks = tasks.filter((t) => t.id !== id);
    },
    async giveBack(id, { reason, date, dueTime }) {
      await wait();
      const dueAt = dueIn(find(id).assigneeId, date, dueTime);
      update(id, { returnNote: reason, date, dueAt, doneAt: null, photo: null });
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
