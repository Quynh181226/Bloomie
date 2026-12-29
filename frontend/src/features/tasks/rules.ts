import type { Role } from '../auth/types.ts';
import { plain } from '../products/rules.ts';
import type { CounterBoard, CounterTask, OwnTask, Part, Task, WorkShift } from './types.ts';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const DAY_NAMES = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const SHORT_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

// DOC-16 dòng 44 → 46: Quản lý giao và sửa, Chủ chỉ xem. Server vẫn kiểm mỗi lần gọi (Q1).
export const canAssign = (roles: Role[]) => roles.includes('manager');

// Mọi ngày giờ tính theo giờ Việt Nam, không theo múi giờ của máy.
const local = (at: number | string) => new Date((typeof at === 'number' ? at : Date.parse(at)) + 7 * HOUR).toISOString();
/** Ngày dạng 2026-12-22. */
export const dayOf = (at: number | string) => local(at).slice(0, 10);
/** Giờ dạng 09:48. */
export const timeOf = (at: number | string) => local(at).slice(11, 16);
const instant = (day: string, time: string) => Date.parse(`${day}T${time}:00+07:00`);

export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
/** Ngày lấy từ đường dẫn, gõ sai thì bỏ qua. */
export const isDay = (day?: string): day is string => !!day && /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day));
const weekday = (day: string) => new Date(day).getUTCDay();
export const mondayOf = (day: string) => addDays(day, -((weekday(day) + 6) % 7));
export const weekOf = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));

/** "22/12" */
export const dayMonth = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;
/** "Thứ Ba 22/12" */
export const dayName = (day: string) => `${DAY_NAMES[weekday(day)]} ${dayMonth(day)}`;
export const shortDay = (day: string) => SHORT_DAYS[weekday(day)];

export type TaskState = 'given' | 'doing' | 'overdue' | 'missed' | 'unmanned' | 'onTime' | 'late';
export const STATES: Record<TaskState, { label: string; look: 'info' | 'bad' | 'done' | 'wait' }> = {
  given: { label: 'Đã giao', look: 'info' },
  doing: { label: 'Đang làm', look: 'info' },
  overdue: { label: 'Quá hạn', look: 'bad' },
  missed: { label: 'Chưa hoàn thành', look: 'bad' },
  unmanned: { label: 'Chưa có người làm', look: 'bad' },
  onTime: { label: 'Đúng hạn', look: 'done' },
  late: { label: 'Trễ hạn', look: 'wait' },
};

/** Phần chung của việc ở mọi màn. Màn của người làm không có giờ hết ca. */
type Timed = Pick<CounterTask, 'dueAt' | 'doneAt'> & { shiftEndsAt?: string | null };

export function stateOf({ dueAt, doneAt, shiftEndsAt }: Timed, now: number): TaskState {
  const due = Date.parse(dueAt);
  if (doneAt) return Date.parse(doneAt) <= due ? 'onTime' : 'late';
  if (shiftEndsAt === null) return 'unmanned';
  if (shiftEndsAt && now >= Date.parse(shiftEndsAt)) return 'missed';
  if (now > due) return 'overdue';
  return dayOf(dueAt) > dayOf(now) ? 'given' : 'doing';
}

const inShift = (task: CounterTask, shift: WorkShift) =>
  task.assigneeId === shift.employeeId &&
  !!task.shiftEndsAt &&
  Date.parse(task.shiftEndsAt) === instant(shift.date, shift.end);

const shiftHours = (s: WorkShift) => `${s.start} – ${s.end}`;
const shiftLabel = (s: WorkShift) => `${s.name ? s.name + ' ' : ''}${shiftHours(s)}`;

/** Các ca của một ngày, người cùng giờ gộp chung một ca. */
export function shiftGroups<T extends CounterTask>(shifts: WorkShift[], tasks: T[], day: string, now: number) {
  const groups = new Map<string, WorkShift[]>();
  for (const s of shifts.filter((one) => one.date === day)) {
    const key = `${s.start}-${s.end}`;
    groups.set(key, [...(groups.get(key) ?? []), s]);
  }
  return [...groups]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, members]) => {
      const [first] = members;
      const name = members.find((s) => s.name)?.name;
      const own = tasks.filter((task) => members.some((s) => inShift(task, s)));
      const phase = now < instant(day, first.start) ? 'before' : now < instant(day, first.end) ? 'during' : 'after';
      return {
        key,
        name: name ? `Ca ${name.toLowerCase()}` : `Ca ${first.start}`,
        title: `Ca ${name ? name.toLowerCase() + ' ' : ''}${shiftHours(first)}`,
        phase: phase as 'before' | 'during' | 'after',
        members: members.map((s) => s.employeeId),
        tasks: own,
        done: own.filter((task) => task.doneAt).length,
      };
    });
}

/** Một ô trong lưới tuần W-80. */
export function boardCell(shifts: WorkShift[], tasks: Task[], personId: string, day: string, today: string) {
  const own = shifts.filter((s) => s.employeeId === personId && s.date === day);
  const lost = tasks.filter((t) => t.assigneeId === personId && t.date === day && !t.doneAt && t.shiftEndsAt === null);
  if (lost.length) return { label: `${lost.length} việc chờ`, kind: 'unmanned' as const };
  if (!own.length) return { label: '–', kind: 'none' as const };
  const name = own.map((s) => s.name ?? s.start).join(' + ');
  const count = tasks.filter((t) => own.some((s) => inShift(t, s))).length;
  if (count) return { label: `${name} · ${count} việc`, kind: 'given' as const };
  return day < today
    ? { label: name, kind: 'past' as const }
    : { label: `${name} · chưa giao`, kind: 'open' as const };
}

/** Việc mất người làm vì đổi lịch, gom theo người cũ và ngày, kèm người có thể nhận hết. */
export function unmannedGroups(lost: Task[], shifts: WorkShift[], tasks: Task[], now: number) {
  const groups = new Map<string, Task[]>();
  for (const task of lost.filter((t) => !t.doneAt && t.shiftEndsAt === null)) {
    const key = `${task.date} ${task.assigneeId}`;
    groups.set(key, [...(groups.get(key) ?? []), task]);
  }
  return [...groups].map(([key, own]) => {
    const { date, assigneeId } = own[0];
    const times = own.map((t) => timeOf(t.dueAt));
    const late = own.some((t) => Date.parse(t.dueAt) <= now);
    const free = shifts.find(
      (s) =>
        s.date === date &&
        s.employeeId !== assigneeId &&
        times.every((time) => s.start <= time && time <= s.end) &&
        !tasks.some((t) => t.assigneeId === s.employeeId && t.date === date),
    );
    return { key, date, assigneeId, tasks: own, substitute: late ? null : (free?.employeeId ?? null) };
  });
}

const shiftsOn = (shifts: WorkShift[], personId: string | null, day: string | null) =>
  shifts.filter((s) => s.employeeId === personId && s.date === day);

/** Những ngày còn giao được cho một người: có ca trong lịch đã công bố và chưa hết ca. */
export function daysToGive(shifts: WorkShift[], personId: string | null, now: number) {
  const open = shifts.filter((s) => s.employeeId === personId && instant(s.date, s.end) > now);
  return [...new Set(open.map((s) => s.date))].sort().map((date) => ({
    date,
    label: `${dayName(date)} · ${shiftsOn(open, personId, date).map(shiftLabel).join(', ')}`,
  }));
}

/** Mọi ngày người đó có ca trong tuần, tính từ ngày đã chọn. */
export const repeatDays = (shifts: WorkShift[], personId: string, from: string) =>
  [...new Set(shifts.filter((s) => s.employeeId === personId).map((s) => s.date))]
    .filter((day) => day >= from && mondayOf(day) === mondayOf(from))
    .sort();

export const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** Tổng giờ của các ca, làm tròn nửa giờ. */
export const totalHours = (shifts: { start: string; end: string }[]) =>
  Math.round(shifts.reduce((sum, s) => sum + minutes(s.end) - minutes(s.start), 0) / 30) / 2;
export const weekHours = (shifts: WorkShift[], personId: string) => totalHours(shifts.filter((s) => s.employeeId === personId));

/** Hạn điền sẵn: việc đầu ca sau giờ vào một tiếng, trong ca là giữa ca, còn lại là lúc hết ca. */
export function suggestTime(shifts: WorkShift[], personId: string, day: string, now: number, part: Part = 'END') {
  const own = shiftsOn(shifts, personId, day);
  const shift = own.find((s) => instant(day, s.end) > now) ?? own[0];
  if (!shift) return '';
  const [from, to] = [minutes(shift.start), minutes(shift.end)];
  const at = part === 'START' ? Math.min(from + 60, to) : Math.round((from + to) / 60) * 30;
  const time = `${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}`;
  return part === 'END' || instant(day, time) <= now ? shift.end : time;
}

/** "1730" → "17:30" */
export function formatTimeTyping(text: string) {
  if (text.includes(':')) return text.replace(/[^\d:]/g, '').slice(0, 5);
  const digits = text.replace(/\D/g, '').slice(0, 4);
  return digits.length < 3 ? digits : `${digits.slice(0, -2)}:${digits.slice(-2)}`;
}

/** "9:30" → "09:30", không phải giờ thì null. */
export function parseTime(text: string) {
  const time = text.trim().padStart(5, '0');
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : null;
}

type Draft = { title: string; assigneeId: string | null; date: string | null; time: string };
export type TaskErrors = Partial<Record<keyof Draft, string>>;

/** Lỗi của ô hạn. Việc luôn gắn với một ca nên hạn phải nằm trong giờ ca. */
export function checkTime(text: string, shifts: WorkShift[], personId: string, day: string, now: number) {
  const time = parseTime(text);
  if (!time) return 'Nhập giờ và phút, ví dụ 17:00';
  const own = shiftsOn(shifts, personId, day);
  if (!own.some((s) => s.start <= time && time <= s.end)) {
    return `Ca làm ${own.map(shiftHours).join(' và ')}, chọn hạn trong giờ đó`;
  }
  return instant(day, time) <= now ? 'Giờ này đã qua' : null;
}

/** `kept`: đang sửa mà không đổi người, ngày, giờ thì giữ nguyên hạn cũ dù đã qua. */
export function checkTask({ title, assigneeId, date, time }: Draft, shifts: WorkShift[], now: number, kept = false) {
  const errors: TaskErrors = {};
  if (!title.trim()) errors.title = 'Hãy nhập nội dung việc';
  if (!assigneeId) errors.assigneeId = 'Hãy chọn người làm';
  else if (!date) errors.date = 'Hãy chọn ngày làm';
  else if (!kept) {
    const problem = checkTime(time, shifts, assigneeId, date, now);
    if (problem) errors.time = problem;
  }
  return errors;
}

type Filter = { text: string; person: string; status: TaskState | 'all' };

export function searchTasks(tasks: Task[], { text, person, status }: Filter, now: number) {
  const wanted = plain(text);
  return tasks.filter(
    (t) =>
      (!wanted || plain(t.title).includes(wanted)) &&
      (person === 'all' || t.assigneeId === person) &&
      (status === 'all' || stateOf(t, now) === status),
  );
}

/** Ba tab của M-20. Việc trễ từ hôm trước nằm ở Hôm nay để không bị bỏ quên. */
export function splitMine(tasks: OwnTask[], now: number) {
  const today = dayOf(now);
  const sorted = tasks.toSorted((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
  const open = sorted.filter((t) => !t.doneAt);
  return {
    today: open.filter((t) => t.date <= today),
    upcoming: open.filter((t) => t.date > today),
    done: tasks.filter((t) => t.doneAt).sort((a, b) => Date.parse(b.doneAt!) - Date.parse(a.doneAt!)),
  };
}

function lateBy(ms: number) {
  if (ms < HOUR) return `${Math.max(1, Math.floor(ms / 60_000))} phút`;
  return ms < 2 * DAY ? `${Math.floor(ms / HOUR)} giờ` : `${Math.floor(ms / DAY)} ngày`;
}

/** "Hạn hôm nay 12:00", "Hạn T2 21/12 18:00, trễ 16 giờ" */
export function dueLabel(dueAt: string, now: number) {
  const day = dayOf(dueAt);
  const when = day === dayOf(now) ? 'hôm nay' : `${shortDay(day)} ${dayMonth(day)}`;
  const late = now - Date.parse(dueAt);
  return `Hạn ${when} ${timeOf(dueAt)}${late > 0 ? `, trễ ${lateBy(late)}` : ''}`;
}

/** W-04: các ca hôm nay, mỗi người có việc một thẻ. `current` là ca đang làm, hoặc ca gần nhất. */
export function counterGroups({ people, shifts, tasks }: CounterBoard, now: number) {
  const groups = shiftGroups(shifts, tasks, dayOf(now), now).map((group) => ({
    ...group,
    people: people
      .map(({ id, name }) => {
        const own = group.tasks.filter((t) => t.assigneeId === id);
        return { id, name, tasks: own, done: own.filter((t) => t.doneAt).length };
      })
      .filter((p) => p.tasks.length),
  }));
  const current =
    groups.findLast((g) => g.phase === 'during' && g.tasks.length) ??
    groups.findLast((g) => g.phase === 'during') ??
    groups.find((g) => g.phase === 'before') ??
    groups.at(-1);
  return { groups, current: current?.key ?? null };
}
