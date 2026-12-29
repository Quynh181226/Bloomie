import { checkFree, checkHours, findGaps } from '../features/shifts/rules.ts';
import type { Free, Hours, OwnShift, Person, Shift, ShiftChange, ShiftsService, ShiftTemplate } from '../features/shifts/types.ts';
import { addDays, dayMonth, dayOf, mondayOf, shortDay, timeOf, weekOf } from '../features/tasks/rules.ts';
import { ApiError } from '../lib/api.ts';
import type { Tell } from './notifications.ts';
import { PLACES } from './places.ts';
import { FIGMA_STAFF } from './staff.ts';

/** DỮ LIỆU GIẢ: ca mẫu theo khung W-71, lịch theo khung W-72 trên Figma. Tải lại trang là về ban đầu. */
const TEMPLATES: [name: string, kind: ShiftTemplate['kind'], start: string, end: string, weekday?: number, weekend?: number][] = [
  ['Sáng', 'MAIN', '06:45', '14:45', 2, 3],
  ['Chiều', 'MAIN', '14:45', '22:45', 3, 4],
  ['Đầu sáng', 'SHORT', '06:45', '10:45'],
  ['Trưa', 'SHORT', '10:45', '14:45'],
  ['Đầu chiều', 'SHORT', '14:45', '18:45'],
  ['Tối', 'SHORT', '18:45', '22:45'],
  ['Chiều tối', 'SHORT', '16:45', '22:45'],
];
/** S là ca Sáng, C là ca Chiều, dấu – là nghỉ, còn lại là giờ. Mã nhân viên theo `staff.ts`, bảy ngày từ thứ Hai. */
type Plan = Record<string, string>;
const THIS_WEEK: Plan = {
  e3: 'S S S S S S –',
  e4: 'S S S – S S S',
  e5: 'C C C C C C –',
  e6: '– C C C C C C',
  e7: '09:00-13:00 – 09:00-13:00 – 09:00-13:00 – –',
  e8: '– 17:00-21:00 – 17:00-21:00 – 17:00-21:00 –',
  e9: '– – – – – – S',
  e10: 'C – – – – – C',
  e12: 'S S S S S S –',
  e13: 'C C C C C C –',
  e17: 'S S S S S S –',
  e18: 'C C C C C C –',
  e22: 'S S S S S S –',
};
const NEXT_WEEK: Plan = {
  ...THIS_WEEK,
  e3: '– S S S S S S',
  e4: 'S S – S S S S',
  e5: 'C C C C C C –',
  e6: '– C C C C C C',
  e7: 'C – 14:45-18:45 16:45-22:45 – C C',
  e8: '14:45-18:45 18:45-22:45 18:45-22:45 – C 14:45-18:45 C',
  e9: 'S 14:45-18:45 06:45-10:45 – – – C',
  e10: '18:45-22:45 – 10:45-14:45 10:45-16:45 – S S',
};
/** Giờ rảnh gửi thêm ngoài những ca đã xếp. Hoàng Gia Huy (e10) chưa gửi. */
const EXTRA_FREE: [id: string, day: number, start: string, end: string][] = [['e9', 5, '17:00', '22:45']];

type Stored = { placeId: string; monday: string; publishedAt: string | null; reason: string | null; shifts: Shift[] };

const refuse = (status: number, code: string, detail: string) => new ApiError(status, { code, detail });
const placeOf = (employeeId: string) => FIGMA_STAFF.find((e) => e.id === employeeId)!.place.id;

export type MockShifts = ReturnType<typeof createMockShifts>;

export function createMockShifts(now: () => number = Date.now, delay = 0, viewer: () => { id: string } | null = () => null, tell: Tell = () => {}) {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const thisWeek = mondayOf(dayOf(now()));
  let nextId = 1;
  const templates = new Map<string, ShiftTemplate[]>(
    PLACES.map((place) => [
      place.id,
      TEMPLATES.map(([name, kind, start, end, weekday = null, weekend = null], i) => ({
        id: `${place.id}-ca${i + 1}`, name, kind, start, end, weekday, weekend,
      })),
    ]),
  );
  const nameOf = (shift: Pick<Shift, 'templateId' | 'start' | 'end'>) => {
    const template = [...templates.values()].flat().find((t) => t.id === shift.templateId);
    return template?.start === shift.start && template.end === shift.end ? template.name : null;
  };

  function planned(plan: Plan, placeId: string, monday: string): Shift[] {
    const own = templates.get(placeId)!;
    return Object.entries(plan).filter(([id]) => placeOf(id) === placeId).flatMap(([employeeId, text]) =>
      text.split(' ').flatMap((cell, n) => {
        if (cell === '–') return [];
        const template = cell === 'S' ? own[0] : cell === 'C' ? own[1] : own.find((t) => `${t.start}-${t.end}` === cell);
        const [start, end] = template ? [template.start, template.end] : cell.split('-');
        const templateId = template?.id ?? null;
        return [{ id: `ca${nextId++}`, employeeId, date: addDays(monday, n), templateId, name: template?.name ?? null, start, end, clocked: false }];
      }),
    );
  }

  const weeks: Stored[] = PLACES.flatMap(({ id: placeId }) =>
    [-7, 0, 7].map((offset) => {
      const monday = addDays(thisWeek, offset);
      const done = offset < 7;
      return {
        placeId,
        monday,
        publishedAt: done ? new Date(`${addDays(monday, -1)}T18:20:00+07:00`).toISOString() : null,
        reason: done ? 'Đang tuyển thêm người' : null,
        shifts: planned(done ? THIS_WEEK : NEXT_WEEK, placeId, monday),
      };
    }),
  );
  const next = addDays(thisWeek, 7);
  let availability: Free[] = [
    ...weeks.filter((w) => w.monday === next).flatMap((w) => w.shifts)
      .filter((s) => s.employeeId !== 'e10')
      .map(({ employeeId, date, start, end }) => ({ employeeId, date, start, end })),
    ...EXTRA_FREE.map(([employeeId, day, start, end]) => ({ employeeId, date: addDays(next, day), start, end })),
  ];

  const weekAt = (placeId: string, monday: string) => weeks.find((w) => w.placeId === placeId && w.monday === monday);
  function open(placeId: string, monday: string) {
    const known = weekAt(placeId, monday);
    if (known) return known;
    const made: Stored = { placeId, monday, publishedAt: null, reason: null, shifts: [] };
    weeks.push(made);
    return made;
  }
  function find(id: string) {
    const week = weeks.find((w) => w.shifts.some((s) => s.id === id));
    if (!week) throw refuse(404, 'NOT_FOUND', 'Ca này không còn nữa. Bạn tải lại trang nhé.');
    const shift = week.shifts.find((s) => s.id === id)!;
    if (isClocked(shift)) throw refuse(422, 'SHIFT_CLOCKED', 'Ca này đã có người chấm công nên không sửa được nữa.');
    return { week, shift };
  }
  /** Chưa có dữ liệu chấm công nên coi như ca đã bắt đầu là có người chấm. */
  const isClocked = (s: Pick<Shift, 'date' | 'start'>) => `${s.date} ${s.start}` <= `${dayOf(now())} ${timeOf(now())}`;
  const me = () => FIGMA_STAFF.find((e) => e.userId === viewer()?.id);
  /** Tuần đang mở đăng ký, theo đồng hồ lúc gọi. */
  const registering = () => {
    const weekStart = addDays(mondayOf(dayOf(now())), 7);
    const lastDay = addDays(weekStart, -2);
    return { weekStart, lastDay, open: dayOf(now()) <= lastDay };
  };
  const personOf = (id: string): Person => {
    const { userId, name, employment, working } = FIGMA_STAFF.find((e) => e.id === id)!;
    return { id, userId, name, employment, working, homePlace: null };
  };
  const hoursOf = (placeId: string, hours: Hours) => {
    if (!('templateId' in hours)) return { templateId: null, ...hours };
    const { id, start, end } = templates.get(placeId)!.find((t) => t.id === hours.templateId)!;
    return { templateId: id, start, end };
  };
  function guard(employeeId: string, date: string, { start, end }: { start: string; end: string }, self?: string) {
    const others = weeks.flatMap((w) => w.shifts).filter((s) => s.employeeId === employeeId && s.date === date && s.id !== self);
    const { error } = checkHours({ person: personOf(employeeId), start, end, others, registering: false });
    if (error) throw refuse(422, error.includes('trùng') ? 'SHIFT_OVERLAP' : 'PART_TIME_HOURS', error);
  }

  const ownShift = (placeId: string, s: Shift): OwnShift => {
    const main = templates.get(placeId)!.some((t) => t.id === s.templateId && t.kind === 'MAIN');
    return { id: s.id, branchId: placeId, date: s.date, name: main ? nameOf(s) : null, start: s.start, end: s.end };
  };
  const dayShifts = (week: Stored, employeeId: string, date: string) =>
    week.shifts
      .filter((s) => s.employeeId === employeeId && s.date === date)
      .map((s) => ownShift(week.placeId, s))
      .sort((a, b) => a.start.localeCompare(b.start));
  /** Ngày bị sửa sau khi công bố, như bảng `shift_change` của server. */
  let changes: (Omit<ShiftChange, 'canDecline'> & { employeeId: string; byUserId: string })[] = [];
  /** Sửa ca của một ngày. Lịch đã công bố thì báo người đó. */
  function edit(week: Stored, employeeId: string, date: string, reason: string, work: () => void) {
    const was = dayShifts(week, employeeId, date);
    work();
    const { userId } = FIGMA_STAFF.find((e) => e.id === employeeId)!;
    const by = me();
    if (!week.publishedAt || !by || by.userId === userId) return;
    const old = changes.find((c) => c.employeeId === employeeId && c.date === date && c.branchId === week.placeId);
    changes = [
      ...changes.filter((c) => c !== old),
      {
        employeeId, date, branchId: week.placeId, before: old && !old.seen ? old.before : was, byUserId: by.userId, changedBy: by.name,
        changedAt: new Date(now()).toISOString(), reason: reason || null, seen: false, declined: false,
      },
    ];
    tell(userId, 'ScheduleChanged', `Ca của bạn ${shortDay(date)} ${dayMonth(date)} đã được sửa`, `/app/schedule?day=${date}`);
  }

  const service: ShiftsService = {
    async week(placeId, monday) {
      await wait();
      const found = weekAt(placeId, monday);
      const days = weekOf(monday);
      return {
        published: !!found?.publishedAt,
        publishedAt: found?.publishedAt ?? null,
        understaffReason: found?.reason ?? null,
        people: FIGMA_STAFF.filter((e) => e.place.id === placeId && e.role === 'staff').map((e) => personOf(e.id)),
        shifts: (found?.shifts ?? []).map((s) => ({ ...s, name: nameOf(s), clocked: isClocked(s) })),
        availability: availability.filter((a) => placeOf(a.employeeId) === placeId && days.includes(a.date)),
        templates: templates.get(placeId) ?? [],
      };
    },
    async add(placeId, employeeId, days, wanted, reason) {
      await wait();
      const hours = hoursOf(placeId, wanted);
      for (const day of days) guard(employeeId, day, hours);
      for (const date of days) {
        const week = open(placeId, mondayOf(date));
        edit(week, employeeId, date, reason, () =>
          week.shifts.push({ id: `ca${nextId++}`, employeeId, date, ...hours, name: null, clocked: false }),
        );
      }
    },
    async change(id, wanted, reason) {
      await wait();
      const { week, shift } = find(id);
      const hours = hoursOf(week.placeId, wanted);
      guard(shift.employeeId, shift.date, hours, id);
      edit(week, shift.employeeId, shift.date, reason, () => Object.assign(shift, hours));
    },
    async remove(id, reason) {
      await wait();
      const { week, shift } = find(id);
      edit(week, shift.employeeId, shift.date, reason, () => {
        week.shifts = week.shifts.filter((s) => s.id !== id);
      });
    },
    async copy(placeId, monday) {
      await wait();
      const week = open(placeId, monday);
      if (week.publishedAt) throw refuse(422, 'ALREADY_PUBLISHED', 'Lịch tuần này đã công bố, bạn sửa từng ca nhé.');
      const last = weekAt(placeId, addDays(monday, -7))?.shifts ?? [];
      if (!last.length) throw refuse(422, 'NOTHING_TO_COPY', 'Tuần trước chưa có ca nào để chép.');
      const fresh = last
        .map((s) => ({ ...s, id: `ca${nextId++}`, date: addDays(s.date, 7) }))
        .filter((s) => !week.shifts.some((old) => old.employeeId === s.employeeId && old.date === s.date));
      week.shifts.push(...fresh);
      return { copied: fresh.length, skipped: 0 };
    },
    async publish(placeId, monday, reason) {
      await wait();
      const week = open(placeId, monday);
      if (!week.shifts.length) throw refuse(422, 'EMPTY_WEEK', 'Tuần này chưa xếp ca nào.');
      const missing = findGaps(templates.get(placeId)!, week.shifts, monday).length > 0;
      if (missing && !reason) throw refuse(422, 'REASON_REQUIRED', 'Còn khung giờ thiếu người. Bạn ghi lý do rồi công bố.');
      week.publishedAt = new Date(now()).toISOString();
      week.reason = missing ? reason : null;
      for (const { id, userId } of FIGMA_STAFF) {
        if (week.shifts.some((s) => s.employeeId === id)) {
          tell(userId, 'SchedulePublished', `Lịch tuần ${dayMonth(monday)} đã công bố`, `/app/schedule?day=${monday}`);
        }
      }
    },
    async saveTemplate(placeId, draft, id) {
      await wait();
      const own = templates.get(placeId)!;
      const saved = id ? own.map((t) => (t.id === id ? { ...draft, id } : t)) : [...own, { ...draft, id: `ca${nextId++}` }];
      templates.set(placeId, saved.sort((a, b) => a.kind.localeCompare(b.kind) || a.start.localeCompare(b.start) || a.end.localeCompare(b.end)));
    },
    async removeTemplate(id) {
      await wait();
      for (const [placeId, own] of templates) templates.set(placeId, own.filter((t) => t.id !== id));
    },
    async mine(monday) {
      await wait();
      const person = me();
      const week = person && weekAt(person.place.id, monday);
      if (!week?.publishedAt) return { published: [], shifts: [], changes: [] };
      const own = week.shifts.filter((s) => s.employeeId === person!.id);
      return {
        published: [week.placeId],
        shifts: own
          .map((s) => ownShift(week.placeId, s))
          .sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`)),
        changes: changes
          .filter((c) => c.employeeId === person!.id && weekOf(monday).includes(c.date) && c.date >= dayOf(now()))
          .map(({ employeeId, byUserId: _, ...c }) => {
            const [first] = dayShifts(week, employeeId, c.date);
            return { ...c, canDecline: !c.declined && !!first && !isClocked(first) };
          }),
      };
    },
    async answerChange(placeId, date, answer) {
      await wait();
      const person = me()!;
      const change = changes.find((c) => c.employeeId === person.id && c.date === date && c.branchId === placeId);
      if (!change) throw refuse(404, 'NOT_FOUND', 'Ca này không còn nữa. Bạn tải lại trang nhé.');
      changes = changes.map((c) => (c === change ? { ...c, seen: true, declined: c.declined || answer === 'decline' } : c));
      if (answer === 'decline' && !change.declined) {
        const link = `/admin/shifts?week=${mondayOf(date)}&place=${placeId}`;
        tell(change.byUserId, 'ShiftDeclined', `${person.name} không làm được ca ${shortDay(date)} ${dayMonth(date)}`, link);
      }
    },
    async registration() {
      await wait();
      const person = me();
      if (!person || person.role === 'owner') throw refuse(403, 'FORBIDDEN', 'Bạn không có quyền làm việc này.');
      const { weekStart, ...rest } = registering();
      const days = weekOf(weekStart);
      return {
        weekStart,
        ...rest,
        days: availability
          .filter((a) => a.employeeId === person.id && days.includes(a.date))
          .map(({ date, start, end }) => ({ date, start, end }))
          .sort((a, b) => a.date.localeCompare(b.date)),
        templates: templates.get(person.place.id)!.map(({ name, start, end }) => ({ name, start, end })),
      };
    },
    async register(weekStart, days) {
      await wait();
      const open = registering();
      if (!open.open || open.weekStart !== weekStart) {
        throw refuse(422, 'REGISTRATION_CLOSED', 'Đã hết hạn đăng ký tuần này. Cần đổi ca, bạn nhắn Quản lý nhé.');
      }
      if (days.some((d) => checkFree(d.start, d.end))) throw refuse(422, 'FREE_HOURS', 'Mỗi ngày cần rảnh ít nhất 4 tiếng.');
      const employeeId = me()!.id;
      const week = weekOf(weekStart);
      availability = [
        ...availability.filter((a) => a.employeeId !== employeeId || !week.includes(a.date)),
        ...days.map((d) => ({ employeeId, ...d })),
      ];
    },
  };

  return {
    service,
    /** Gỡ ca sau ngày làm cuối của người nghỉ việc, giữ ca đã bắt đầu. */
    clear(employeeId: string, lastDay: string) {
      for (const week of weeks) week.shifts = week.shifts.filter((s) => s.employeeId !== employeeId || s.date <= lastDay || isClocked(s));
    },
    /** Lịch đã công bố, cho phần giao việc. */
    published(placeId: string, monday: string) {
      const week = weekAt(placeId, monday);
      return week?.publishedAt
        ? { publishedAt: week.publishedAt, shifts: week.shifts.map(({ id, employeeId, date, start, end, templateId }) => ({
            id, employeeId, date, name: nameOf({ templateId, start, end }), start, end,
          })) }
        : null;
    },
  };
}
