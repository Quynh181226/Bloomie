import type { Role } from '../features/auth/types.ts';
import { addDays, dayMonth, dayOf, minutes, mondayOf, shortDay } from '../features/tasks/rules.ts';
import type { WorkShift } from '../features/tasks/types.ts';
import { addMonths, isPending, monthOf } from '../features/timesheet/rules.ts';
import type {
  Adjustment, Confirmation, DayRequest, Decision, Field, OwnPeriod, Period, PersonRow, TimesheetService, Total, WorkDay,
} from '../features/timesheet/types.ts';
import { ApiError } from '../lib/api.ts';
import type { Tell } from './notifications.ts';
import type { MockShifts } from './shifts.ts';
import { FIGMA_STAFF } from './staff.ts';

type Punch = {
  id: string; placeId: string; employeeId: string; date: string; name: string | null; start: string; end: string;
  in: number | null; out: number | null; overtime: Decision; decidedBy: string | null; decidedAt: string | null; note: string | null;
};
type Asked = DayRequest & { id: string; recordId: string; oldValue: string | null; reviewedBy: string | null; reviewedAt: string | null };
type Sent = { workedMin: number; overtimeMin: number; sentAt: number; confirmedAt: number | null; reason: string | null };
type Stored = { id: string; placeId: string; month: string; status: Period['status']; closedBy: string | null; closedAt: string | null; sent: Map<string, Sent> };

const MIN = 60_000;
const GRACE = 5;
const EXTRA = 15;
const TWO_DAYS = 2 * 24 * 60 * MIN;
const MANAGER = 'e2';
const VY = 'e3';
const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="#e4e6ee"/><circle cx="160" cy="96" r="38" fill="#8b93af"/><path d="M84 240c0-52 34-82 76-82s76 30 76 82z" fill="#8b93af"/></svg>',
)}`;

const refuse = (status: number, code: string, detail: string, more: object = {}) => new ApiError(status, { code, detail, ...more });
const at = (day: string, time: string) => Date.parse(`${day}T${time}:00+07:00`);
const iso = (time: number | null) => (time === null ? null : new Date(time).toISOString());
const person = (id: string) => FIGMA_STAFF.find((e) => e.id === id)!;

/**
 * DỮ LIỆU GIẢ: tháng trước đã hết để thử gửi, xác nhận và chốt; tháng này có vài lượt thiếu và muộn như khung W-73, W-74.
 * Quy tắc theo workforce-service. Tải lại trang là về ban đầu, và không nối với lượt chấm ở máy quầy giả.
 */
export function createMockTimesheet(
  viewer: () => { id: string; roles: Role[] } | null,
  published: MockShifts['published'],
  now: () => number = Date.now,
  delay = 0,
  tell: Tell = () => {},
): TimesheetService {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const thisMonth = monthOf(now());
  const lastMonth = addMonths(thisMonth, -1);
  let nextId = 1;
  let asked: Asked[] = [];
  const periods: Stored[] = [];

  const daysOf = (month: string) => {
    const first = `${month}-01`;
    return Array.from({ length: 31 }, (_, i) => addDays(first, i)).filter((d) => d.startsWith(month));
  };
  const place = (employeeId: string) => person(employeeId).place.id;
  const record = (employeeId: string, date: string, { name, start, end }: Pick<WorkShift, 'name' | 'start' | 'end'>): Punch => {
    const over = at(date, end) <= now();
    const id = `cong${nextId++}`;
    return {
      id, placeId: place(employeeId), employeeId, date, name, start, end,
      in: at(date, start) <= now() ? at(date, start) - 3 * MIN : null, out: over ? at(date, end) + 2 * MIN : null,
      overtime: 'PENDING', decidedBy: null, decidedAt: null, note: null,
    };
  };

  /** Tháng này lấy mẫu từ lịch tuần này, vì lịch giả chỉ có ba tuần. */
  function seed(): Punch[] {
    const morning = { name: 'Sáng', start: '06:45', end: '14:45' };
    const workdays = (month: string) => daysOf(month).filter((d) => shortDay(d) !== 'CN');
    const week = [...new Set(FIGMA_STAFF.map((e) => e.place.id))].flatMap((id) => published(id, mondayOf(dayOf(now())))?.shifts ?? []);
    return [
      ...[VY, MANAGER].flatMap((id) => workdays(lastMonth).map((d) => record(id, d, morning))),
      ...workdays(thisMonth).map((d) => record(MANAGER, d, morning)),
      ...daysOf(thisMonth).flatMap((d) => week.filter((s) => shortDay(s.date) === shortDay(d)).map((s) => record(s.employeeId, d, s))),
    ];
  }
  const records = seed();
  /** Ca thứ mấy tính từ ca gần nhất đã hết của một người trong tháng. */
  const past = (employeeId: string, month: string, back: number) =>
    records.filter((r) => r.employeeId === employeeId && r.date.startsWith(month) && r.out !== null).at(-1 - back);
  const seedAsk = (r: Punch | undefined, field: Field, time: string, reason: string) => {
    if (!r) return;
    const old = field === 'CHECK_IN' ? r.in : r.out;
    asked.push({
      id: `yc${nextId++}`, recordId: r.id, field, time: iso(at(r.date, time))!, reason, status: 'PENDING', reviewNote: null, oldValue: iso(old),
      requestedAt: iso(at(r.date, r.end) + 25 * MIN)!, reviewedBy: null, reviewedAt: null,
    });
  };
  const edit = (r: Punch | undefined, part: Partial<Punch>) => r && Object.assign(r, part);
  {
    const [forgot, late, stayed] = [3, 8, 12].map((n) => past(VY, lastMonth, n)!);
    const missed = past(VY, thisMonth, 0);
    const slept = past(VY, thisMonth, 1);
    const ha = past('e5', thisMonth, 1);
    const bao = past('e6', thisMonth, 0);
    const own = past(MANAGER, thisMonth, 2);
    const anh = past('e4', thisMonth, 2);
    const bao2 = past('e6', thisMonth, 3);
    edit(forgot, { out: null });
    edit(late, { in: at(late.date, late.start) + 6 * MIN });
    edit(stayed, { out: at(stayed.date, stayed.end) + 60 * MIN });
    edit(missed, { out: null });
    if (slept) edit(slept, { in: at(slept.date, slept.start) + 6 * MIN });
    edit(ha, { out: null });
    seedAsk(ha, 'CHECK_OUT', ha?.end ?? '', 'Quên chấm khi ra ca');
    if (bao) edit(bao, { in: at(bao.date, bao.start) + 12 * MIN });
    seedAsk(bao, 'CHECK_IN', bao?.start ?? '', 'Nhận hàng ở cửa');
    edit(own, { out: null });
    seedAsk(own, 'CHECK_OUT', own?.end ?? '', 'Đi giao hàng rồi về thẳng');
    if (anh) edit(anh, { out: at(anh.date, anh.end) + 60 * MIN });
    if (bao2) edit(bao2, { out: at(bao2.date, bao2.end) + 45 * MIN });
  }

  function dayOfRecord(r: Punch): WorkDay {
    const over = at(r.date, r.end) <= now();
    const full = r.in !== null && r.out !== null;
    const late = r.in === null ? 0 : Math.floor((r.in - at(r.date, r.start)) / MIN);
    const early = r.out === null ? 0 : Math.floor((at(r.date, r.end) - r.out) / MIN);
    const [lateMin, earlyLeaveMin] = [late > GRACE ? late : 0, early > GRACE ? early : 0];
    const extra = full ? Math.floor((r.out! - at(r.date, r.end)) / MIN) : 0;
    const extraMin = extra >= EXTRA ? extra : 0;
    return {
      shiftId: r.id, attendanceId: r.in || r.out ? r.id : null, branchId: r.placeId, employeeId: r.employeeId, date: r.date, shiftName: r.name,
      start: r.start, end: r.end, checkInAt: iso(r.in), checkOutAt: iso(r.out),
      state: full ? 'DONE' : !over ? (r.in === null ? 'UPCOMING' : 'WORKING') : r.in !== null ? 'MISSING_OUT' : r.out !== null ? 'MISSING_IN' : 'ABSENT',
      lateMin, earlyLeaveMin, workedMin: full ? Math.max(0, minutes(r.end) - minutes(r.start) - lateMin - earlyLeaveMin) : 0, photoMissing: false,
      extraMin, overtimeStatus: extraMin ? r.overtime : null, overtimeMin: extraMin && r.overtime === 'APPROVED' ? extraMin : 0, overtimeNote: r.note,
      requests: asked.filter((q) => q.recordId === r.id && q.status !== 'REPLACED').toReversed()
        .map(({ field, time, reason, status, reviewNote, requestedAt }) => ({ field, time, reason, status, reviewNote, requestedAt })),
    };
  }
  function total(days: WorkDay[]): Total {
    const sum = (of: (d: WorkDay) => number) => days.reduce((n, d) => n + of(d), 0);
    return {
      workDays: new Set(days.filter((d) => d.workedMin).map((d) => d.date)).size, workedMin: sum((d) => d.workedMin), overtimeMin: sum((d) => d.overtimeMin),
      lateCount: sum((d) => (d.lateMin ? 1 : 0)), lateMin: sum((d) => d.lateMin), earlyLeaveMin: sum((d) => d.earlyLeaveMin),
      missing: sum((d) => (d.state.startsWith('MISSING') ? 1 : 0)), absent: sum((d) => (d.state === 'ABSENT' ? 1 : 0)),
    };
  }
  const daysIn = (placeId: string, month: string) => records.filter((r) => r.placeId === placeId && r.date.startsWith(month)).map(dayOfRecord);

  const me = () => FIGMA_STAFF.find((e) => e.userId === viewer()?.id);
  const isManager = () => !!viewer()?.roles.includes('manager');
  /** Quản lý duyệt cho nhân viên nơi mình, Chủ duyệt cho Quản lý, không ai tự duyệt (D-070). */
  const canDecide = (r: Punch) =>
    r.employeeId !== me()?.id && (person(r.employeeId).role === 'manager' ? !!viewer()?.roles.includes('owner') : isManager() && place(me()!.id) === r.placeId);
  const forbidden = () => refuse(403, 'FORBIDDEN', 'Bạn không có quyền làm việc này.');
  const gone = () => refuse(404, 'NOT_FOUND', 'Mục này không còn nữa. Bạn tải lại trang nhé.');

  function stored(placeId: string, month: string) {
    const known = periods.find((p) => p.placeId === placeId && p.month === month);
    if (known) return known;
    const made: Stored = { id: `ky${nextId++}`, placeId, month, status: 'OPEN', closedBy: null, closedAt: null, sent: new Map() };
    periods.push(made);
    return made;
  }
  const closedError = (month: string) => refuse(409, 'TIMESHEET_CLOSED', `Công tháng ${Number(month.slice(5))} đã chốt nên không sửa được nữa.`);
  function requireOpen(r: Punch) {
    if (stored(r.placeId, monthOf(at(r.date, r.start))).status === 'CLOSED') throw closedError(r.date.slice(0, 7));
  }
  const stateOf = (sent: Sent | undefined, t: Total): Confirmation =>
    !sent ? 'NOT_SENT' : sent.confirmedAt && sent.workedMin === t.workedMin && sent.overtimeMin === t.overtimeMin ? 'CONFIRMED' : 'WAITING';

  function view(p: Stored): Period {
    const all = daysIn(p.placeId, p.month);
    const people = FIGMA_STAFF.filter((e) => all.some((d) => d.employeeId === e.id)).map((e): PersonRow => {
      const days = all.filter((d) => d.employeeId === e.id);
      const sums = total(days);
      const sent = p.sent.get(e.id);
      const confirmation = stateOf(sent, sums);
      const mine = e.id === me()?.id;
      return {
        employeeId: e.id, name: e.name, working: e.working, ...sums, confirmation, sentAt: iso(sent?.sentAt ?? null),
        confirmedAt: confirmation === 'CONFIRMED' ? iso(sent!.confirmedAt) : null, substituteReason: confirmation === 'CONFIRMED' ? sent!.reason : null,
        mine, canSubstitute: confirmation === 'WAITING' && !mine && now() - sent!.sentAt >= TWO_DAYS, days,
      };
    });
    const last = daysOf(p.month).at(-1)!;
    return {
      id: p.id, branchId: p.placeId, month: p.month, status: p.status, closedBy: p.closedBy, closedAt: p.closedAt,
      monthOver: dayOf(now()) >= last && all.every((d) => at(d.date, d.end) <= now()),
      pending: all.filter(isPending).length, missing: all.filter((d) => d.state.startsWith('MISSING')).length, people,
    };
  }
  function find(id: string) {
    const period = periods.find((p) => p.id === id);
    if (!period) throw gone();
    return period;
  }
  /** Kỳ còn mở, đã hết tháng và không còn việc. */
  function ready(id: string, step: string, needConfirmed = false) {
    const period = find(id);
    if (!isManager()) throw forbidden();
    if (period.status === 'CLOSED') throw closedError(period.month);
    const seen = view(period);
    if (!seen.monthOver) throw refuse(422, 'MONTH_NOT_OVER', 'Hết ca cuối của tháng thì mới gửi và chốt công được.');
    const unconfirmed = needConfirmed ? seen.people.filter((p) => p.confirmation !== 'CONFIRMED').map((p) => p.name) : [];
    const left = [
      seen.pending ? `${seen.pending} yêu cầu chờ duyệt` : '', seen.missing ? `${seen.missing} ca thiếu giờ chấm` : '',
      unconfirmed.length ? `${unconfirmed.length} người chưa xác nhận công` : '',
    ].filter(Boolean);
    if (left.length) throw refuse(409, 'TIMESHEET_NOT_READY', `Còn ${left.join(', ')} nên chưa ${step} được.`, { unconfirmed });
    return { period, seen };
  }

  function toAdjustment(q: Asked): Adjustment {
    const r = records.find((one) => one.id === q.recordId)!;
    return {
      id: q.id, attendanceId: r.id, branchId: r.placeId, employeeId: r.employeeId, name: person(r.employeeId).name, date: r.date, shiftName: r.name,
      start: r.start, end: r.end, checkInAt: iso(r.in), checkOutAt: iso(r.out), field: q.field, oldValue: q.oldValue, newValue: q.time, reason: q.reason,
      requestedAt: q.requestedAt, status: q.status, reviewedBy: q.reviewedBy, reviewedAt: q.reviewedAt, reviewNote: q.reviewNote,
      photos: [...(r.in ? (['IN'] as const) : []), ...(r.out ? (['OUT'] as const) : [])],
      mine: r.employeeId === me()?.id, canDecide: q.status === 'PENDING' && canDecide(r),
    };
  }
  const newest = (list: Asked[]) => list.filter((q) => q.status !== 'REPLACED').toSorted((a, b) => b.requestedAt.localeCompare(a.requestedAt));
  const ownLink = (date: string) => `/app/schedule/attendance?month=${date.slice(0, 7)}`;
  function guardDecision(r: Punch, status: string, by: string | null, when: string | null, approve: boolean, note: string) {
    if (!canDecide(r)) throw forbidden();
    if (status !== 'PENDING') {
      throw refuse(409, 'ALREADY_DECIDED', `${by} đã xử lý yêu cầu này.`, { status, decidedBy: by, decidedAt: when });
    }
    requireOpen(r);
    if (!approve && !note.trim()) throw refuse(422, 'REASON_REQUIRED', 'Bạn ghi lý do nhé.');
  }

  return {
    async mine(month) {
      await wait();
      const days = records.filter((r) => r.employeeId === me()?.id && r.date.startsWith(month)).map(dayOfRecord);
      const sums = total(days);
      const own = days.length ? stored(days[0].branchId, month) : null;
      const list: OwnPeriod[] = own
        ? [{
            id: own.id, branchId: own.placeId, status: own.status, confirmation: stateOf(own.sent.get(me()!.id), sums),
            workedMin: sums.workedMin, overtimeMin: sums.overtimeMin, confirmedByOther: !!own.sent.get(me()!.id)?.reason,
          }]
        : [];
      return { month, total: sums, days, periods: list };
    },
    async ask({ shiftId, field, time, reason }) {
      await wait();
      const r = records.find((one) => one.id === shiftId && one.employeeId === me()?.id);
      if (!r) throw gone();
      requireOpen(r);
      if (at(r.date, r.end) > now()) throw refuse(422, 'SHIFT_NOT_OVER', 'Hết ca rồi mới xin chỉnh công được.');
      asked = asked.map((q) => (q.recordId === r.id && q.field === field && q.status === 'PENDING' ? { ...q, status: 'REPLACED' } : q));
      asked.push({
        id: `yc${nextId++}`, recordId: r.id, field, time: iso(at(r.date, time))!, reason: reason.trim(), status: 'PENDING', reviewNote: null,
        oldValue: iso(field === 'CHECK_IN' ? r.in : r.out), requestedAt: iso(now())!, reviewedBy: null, reviewedAt: null,
      });
      if (person(r.employeeId).role === 'manager') return;
      const link = `/admin/attendance/requests?month=${r.date.slice(0, 7)}&place=${r.placeId}`;
      for (const boss of FIGMA_STAFF.filter((e) => e.role === 'manager' && e.place.id === r.placeId)) {
        tell(boss.userId, 'RequestSubmitted', `${person(r.employeeId).name} xin chỉnh công ca ${shortDay(r.date)} ${dayMonth(r.date)}`, link);
      }
    },
    async waiting() {
      await wait();
      return newest(asked).map(toAdjustment).filter((q) => q.canDecide);
    },
    async adjustments(placeId, month) {
      await wait();
      return newest(asked).map(toAdjustment).filter((q) => q.branchId === placeId && q.date.startsWith(month));
    },
    async decide(id, approve, note = '') {
      await wait();
      const q = asked.find((one) => one.id === id);
      if (!q) throw gone();
      const r = records.find((one) => one.id === q.recordId)!;
      guardDecision(r, q.status, q.reviewedBy, q.reviewedAt, approve, note);
      Object.assign(q, { status: approve ? 'APPROVED' : 'REJECTED', reviewNote: note.trim() || null, reviewedBy: viewerName(), reviewedAt: iso(now()) });
      if (approve) Object.assign(r, q.field === 'CHECK_IN' ? { in: Date.parse(q.time) } : { out: Date.parse(q.time), overtime: 'PENDING', note: null });
      const title = `Yêu cầu chỉnh công ca ${shortDay(r.date)} ${dayMonth(r.date)} ${approve ? 'đã được duyệt' : `bị từ chối: ${note.trim()}`}`;
      tell(person(r.employeeId).userId, 'RequestDecided', title, ownLink(r.date));
    },
    async overtime(placeId, month) {
      await wait();
      return records.filter((r) => r.placeId === placeId && r.date.startsWith(month)).toReversed().flatMap((r) => {
        const { extraMin } = dayOfRecord(r);
        if (!extraMin) return [];
        return [{
          id: r.id, employeeId: r.employeeId, name: person(r.employeeId).name, date: r.date, shiftName: r.name, start: r.start, end: r.end,
          checkOutAt: iso(r.out)!, extraMin, status: r.overtime, decidedBy: r.decidedBy, decidedAt: r.decidedAt, note: r.note,
          mine: r.employeeId === me()?.id, canDecide: r.overtime === 'PENDING' && canDecide(r),
        }];
      });
    },
    async decideOvertime(id, approve, note = '') {
      await wait();
      const r = records.find((one) => one.id === id);
      if (!r) throw gone();
      guardDecision(r, r.overtime, r.decidedBy, r.decidedAt, approve, note);
      Object.assign(r, { overtime: approve ? 'APPROVED' : 'REJECTED', note: note.trim() || null, decidedBy: viewerName(), decidedAt: iso(now()) });
      const title = `${dayOfRecord(r).extraMin} phút làm thêm ${shortDay(r.date)} ${dayMonth(r.date)} ${approve ? 'đã được duyệt' : `không được duyệt: ${note.trim()}`}`;
      tell(person(r.employeeId).userId, 'OvertimeDecided', title, ownLink(r.date));
    },
    async photo() {
      await wait();
      return PICTURE;
    },
    async period(placeId, month) {
      await wait();
      if (month > monthOf(now())) throw refuse(400, 'INVALID_REQUEST', 'Tháng này chưa tới.');
      return view(stored(placeId, month));
    },
    async sendPeriod(id) {
      await wait();
      const { period, seen } = ready(id, 'gửi');
      for (const p of seen.people.filter((one) => !period.sent.has(one.employeeId))) {
        period.sent.set(p.employeeId, { workedMin: p.workedMin, overtimeMin: p.overtimeMin, sentAt: now(), confirmedAt: null, reason: null });
        const month = Number(period.month.slice(5));
        tell(person(p.employeeId).userId, 'TimesheetSent', `Bảng công tháng ${month} đã có, bạn xem rồi xác nhận nhé`, ownLink(period.month));
      }
    },
    async confirm(id, { workedMin, overtimeMin, employeeId, substituteReason }) {
      await wait();
      const period = find(id);
      if (period.status === 'CLOSED') throw closedError(period.month);
      const row = view(period).people.find((p) => p.employeeId === (employeeId ?? me()?.id));
      if (!row) throw gone();
      if (row.confirmation === 'NOT_SENT') throw refuse(409, 'TIMESHEET_NOT_SENT', 'Quản lý chưa gửi bảng công tháng này.');
      if (employeeId && !isManager()) throw forbidden();
      if (employeeId && !substituteReason?.trim()) throw refuse(422, 'REASON_REQUIRED', 'Bạn ghi lý do nhé.');
      if (employeeId && !row.canSubstitute) throw refuse(422, 'TOO_SOON', `Chờ ${row.name} tự xác nhận. Quá 2 ngày bạn mới xác nhận thay được.`);
      if (row.days.some(isPending)) throw refuse(409, 'REQUEST_PENDING', 'Còn yêu cầu chỉnh công chờ duyệt. Xử lý xong rồi mới xác nhận được.');
      if (row.workedMin !== workedMin || row.overtimeMin !== overtimeMin) {
        throw refuse(409, 'HOURS_CHANGED', 'Giờ công vừa thay đổi. Bạn xem lại rồi xác nhận nhé.');
      }
      const sent = period.sent.get(row.employeeId)!;
      period.sent.set(row.employeeId, { ...sent, workedMin, overtimeMin, confirmedAt: now(), reason: employeeId ? substituteReason!.trim() : null });
    },
    async close(id) {
      await wait();
      Object.assign(ready(id, 'chốt', true).period, { status: 'CLOSED', closedBy: viewerName(), closedAt: iso(now()) });
    },
    async reopen(id, reason) {
      await wait();
      if (!isManager() && !viewer()?.roles.includes('owner')) throw forbidden();
      if (!reason.trim()) throw refuse(422, 'REASON_REQUIRED', 'Bạn ghi lý do nhé.');
      Object.assign(find(id), { status: 'OPEN', closedBy: null, closedAt: null });
    },
  };

  function viewerName() {
    const mine = me();
    return mine?.role === 'owner' ? 'Chủ' : (mine?.name ?? '');
  }
}
