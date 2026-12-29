import type { Card, Press, RunningShift } from '../features/attendance/types.ts';
import { dayOf, minutes, mondayOf, timeOf } from '../features/tasks/rules.ts';
import type { WorkShift } from '../features/tasks/types.ts';
import { ApiError } from '../lib/api.ts';
import type { MockShifts } from './shifts.ts';
import { FIGMA_STAFF } from './staff.ts';

type Saved = Pick<Card, 'checkInAt' | 'checkOutAt' | 'lateMin' | 'earlyLeaveMin' | 'workedMin' | 'photoMissing'>;
const EMPTY: Saved = { checkInAt: null, checkOutAt: null, lateMin: 0, earlyLeaveMin: 0, workedMin: null, photoMissing: false };
/** Mức ban đầu trong Cài đặt. */
const GRACE = 5;
const EARLY = 30;

/** DỮ LIỆU GIẢ: chấm công trên lịch giả, tính như workforce-service. Tải lại trang là về ban đầu. */
export function createMockAttendance(published: MockShifts['published'], now: () => number = Date.now) {
  const records = new Map<string, Saved>();
  const today = (placeId: string) =>
    published(placeId, mondayOf(dayOf(now())))?.shifts.filter((s) => s.date === dayOf(now())) ?? [];
  const passed = (time: string) => minutes(timeOf(now())) - minutes(time);

  function cardOf(shift: WorkShift): Card {
    const saved = records.get(shift.id) ?? EMPTY;
    const state = saved.checkOutAt ? 'DONE' : saved.checkInAt ? 'WORKING' : passed(shift.end) >= 0 ? 'MISSED' : passed(shift.start) < -EARLY ? 'TOO_EARLY' : 'NOT_IN';
    const opens = minutes(shift.start) - EARLY;
    return {
      ...saved, state, date: shift.date, shiftId: shift.id, shiftName: shift.name, start: shift.start, end: shift.end,
      opensAt: [Math.floor(opens / 60), opens % 60].map((n) => String(n).padStart(2, '0')).join(':'), takePhoto: true,
    };
  }

  return {
    async card(employeeId: string, placeId: string): Promise<Card> {
      const own = today(placeId).filter((s) => s.employeeId === employeeId).map(cardOf);
      const none: Card = {
        ...EMPTY, state: 'NO_SHIFT', date: dayOf(now()), shiftId: null, shiftName: null, start: null, end: null, opensAt: null, takePhoto: true,
      };
      return own.find((c) => c.state === 'WORKING') ?? own.find((c) => c.state === 'NOT_IN' || c.state === 'TOO_EARLY') ?? own.at(-1) ?? none;
    },
    async press(employeeId: string, placeId: string, { shiftId, action, photo }: Press): Promise<Card> {
      const shift = today(placeId).find((s) => s.id === shiftId && s.employeeId === employeeId);
      if (!shift) throw new ApiError(422, { code: 'NO_SHIFT', detail: 'Hôm nay bạn không có ca này. Bạn liên hệ Quản lý nhé.' });
      const saved = records.get(shiftId) ?? EMPTY;
      const photoMissing = saved.photoMissing || !photo;
      const at = new Date(now()).toISOString();
      if (action === 'IN' && !saved.checkInAt) {
        const late = passed(shift.start);
        records.set(shiftId, { ...saved, checkInAt: at, lateMin: late > GRACE ? late : 0, photoMissing });
      } else if (action === 'OUT' && saved.checkInAt && !saved.checkOutAt) {
        const left = -passed(shift.end);
        const earlyLeaveMin = left > GRACE ? left : 0;
        const workedMin = Math.max(0, minutes(shift.end) - minutes(shift.start) - saved.lateMin - earlyLeaveMin);
        records.set(shiftId, { ...saved, checkOutAt: at, earlyLeaveMin, workedMin, photoMissing });
      }
      return cardOf(shift);
    },
    async today(placeId: string): Promise<RunningShift[]> {
      const groups = new Map<string, RunningShift>();
      for (const s of [...today(placeId)].sort((a, b) => a.start.localeCompare(b.start))) {
        const key = `${s.start}-${s.end}`;
        const group = groups.get(key) ?? { name: s.name, start: s.start, end: s.end, here: [] };
        groups.set(key, group);
        const saved = records.get(s.id);
        if (saved?.checkInAt && !saved.checkOutAt) group.here.push(FIGMA_STAFF.find((e) => e.id === s.employeeId)!.name);
      }
      return [...groups.values()];
    },
  };
}
