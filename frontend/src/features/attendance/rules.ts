import { longDate } from '../../lib/format.ts';
import { timeOf } from '../tasks/rules.ts';
import type { AttendanceState, Card, ClockAction, RunningShift } from './types.ts';

type Look = 'wait' | 'done' | 'none';
const STATUS: Record<AttendanceState, { text: string; look: Look }> = {
  NO_SHIFT: { text: 'Hôm nay không có ca', look: 'none' },
  TOO_EARLY: { text: 'Chưa vào ca', look: 'wait' },
  NOT_IN: { text: 'Chưa vào ca', look: 'wait' },
  MISSED: { text: 'Chưa vào ca', look: 'wait' },
  WORKING: { text: 'Đang trong ca', look: 'done' },
  DONE: { text: 'Đã ra ca', look: 'done' },
};
const ACTIONS: Partial<Record<AttendanceState, ClockAction>> = { NOT_IN: 'IN', WORKING: 'OUT' };

/** 470 → "7 giờ 50 phút" */
export function workedText(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} giờ` : '', rest || !hours ? `${rest} phút` : ''].filter(Boolean).join(' ');
}

const shiftText = (name: string | null, start: string, end: string) => `${name ? `Ca ${name.toLowerCase()} ` : ''}${start} – ${end}`;

/** Chữ trên thẻ W-03. `action` null là không có gì để bấm. */
export function cardView(card: Card) {
  const { state, lateMin, earlyLeaveMin } = card;
  const { text, look } = STATUS[state];
  const spot = (at: string | null, bad: string, good: string) => ({
    time: at ? timeOf(at) : '--:--',
    note: at ? bad || good : '',
    good: !bad,
  });
  return {
    status: text,
    look,
    action: ACTIONS[state] ?? null,
    day: longDate(new Date(`${card.date}T12:00:00`)),
    shift: card.start && card.end ? shiftText(card.shiftName, card.start, card.end) : 'Không có',
    checkIn: spot(card.checkInAt, lateMin ? `Muộn ${workedText(lateMin)}` : '', 'Đúng giờ'),
    checkOut: spot(card.checkOutAt, earlyLeaveMin ? `Sớm ${workedText(earlyLeaveMin)}` : '', ''),
    note:
      state === 'NO_SHIFT' ? 'Bạn liên hệ Quản lý nếu lịch chưa đúng.'
      : state === 'TOO_EARLY' ? `Bạn chấm vào được từ ${card.opensAt}.`
      : state === 'MISSED' ? 'Ca này đã hết giờ. Bạn liên hệ Quản lý nhé.'
      : card.workedMin !== null ? `Giờ công hôm nay: ${workedText(card.workedMin)}`
      : '',
  };
}

/** Dòng dưới màn chờ W-02: ca đang diễn ra và người đã vào. */
export function counterNote(shifts: RunningShift[], now: number) {
  if (!shifts.length) return 'Hôm nay chưa có ca nào trong lịch đã công bố.';
  const time = timeOf(now);
  const running = shifts.filter((s) => s.start <= time && time < s.end);
  const current = running.find((s) => s.name) ?? running[0];
  const people = shifts.flatMap((s) => s.here).join(', ');
  if (current) {
    const label = shiftText(current.name, current.start, current.end);
    return `Đang trong ${label.startsWith('Ca') ? `c${label.slice(1)}` : `ca ${label}`}. ${people ? `Đã vào: ${people}` : 'Chưa ai vào ca'}.`;
  }
  const next = shifts.find((s) => time < s.start);
  if (!next) return `Hôm nay không còn ca nào.${people ? ` Chưa ra ca: ${people}.` : ''}`;
  return `Hiện không có ca. Ca ${next.name?.toLowerCase() ?? 'tiếp theo'} bắt đầu lúc ${next.start}.${people ? ` Đã vào: ${people}.` : ''}`;
}
