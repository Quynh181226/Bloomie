import type { Role } from '../auth/types.ts';
import { workedText } from '../attendance/rules.ts';
import { dayMonth, dayOf, minutes, parseTime, shortDay, timeOf } from '../tasks/rules.ts';
import type { Adjustment, Confirmation, Field, OwnPeriod, Period, Total, WorkDay } from './types.ts';

/** Ma trận quyền dòng 43: Quản lý gửi và chốt, Chủ xem. Server vẫn kiểm mỗi lần gọi (Q1). */
export const canClose = (roles: Role[]) => roles.includes('manager');
/** D-095: mở lại kỳ đã chốt thì cả Chủ cũng được. */
export const canReopen = (roles: Role[]) => canClose(roles) || roles.includes('owner');

/** Tháng lấy từ đường dẫn, gõ sai thì bỏ qua. */
export const isMonth = (month?: string): month is string => !!month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
export const monthOf = (at: number | string) => dayOf(at).slice(0, 7);
export function addMonths(month: string, n: number) {
  const at = Number(month.slice(0, 4)) * 12 + Number(month.slice(5)) - 1 + n;
  return `${Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, '0')}`;
}
/** "Tháng 12/2026" */
export const monthLabel = (month: string) => `Tháng ${Number(month.slice(5))}/${month.slice(0, 4)}`;

/** Phút sang giờ, một số lẻ: 11514 → "191,9". Tự viết vì Hermes thiếu dữ liệu tiếng Việt. */
export function hoursText(min: number) {
  const [whole, rest] = String(Math.round(min / 6) / 10).split('.');
  return whole.replace(/\B(?=(\d{3})+$)/g, '.') + (rest ? `,${rest}` : '');
}

type Slot = Pick<WorkDay, 'date' | 'shiftName' | 'start' | 'end'>;
/** "T2 21/12 · Sáng" */
export const shiftText = ({ date, shiftName, start, end }: Slot) => `${shortDay(date)} ${dayMonth(date)} · ${shiftName ?? `${start} – ${end}`}`;
/** "21/12 19:10" */
export const whenText = (at: string) => `${dayMonth(dayOf(at))} ${timeOf(at)}`;

export const FIELDS: Record<Field, string> = { CHECK_IN: 'Vào', CHECK_OUT: 'Ra' };
export const askText = ({ field, oldValue, newValue }: Pick<Adjustment, 'field' | 'oldValue' | 'newValue'>) =>
  `${FIELDS[field]}: ${oldValue ? timeOf(oldValue) : 'thiếu'}, xin ${timeOf(newValue)}`;

export const isPending = (day: WorkDay) => day.requests.some((r) => r.status === 'PENDING');
export const isMissing = (day: WorkDay) => day.state === 'MISSING_IN' || day.state === 'MISSING_OUT';

type Chip = { label: string; kind: 'wait' | 'bad' | 'info' };
/** Nhãn của một ngày trên M-12, null là đủ giờ và không có gì cần để ý. */
export function dayChip(day: WorkDay): Chip | null {
  if (isPending(day)) return { label: 'Chờ duyệt', kind: 'wait' };
  if (day.state === 'MISSING_OUT') return { label: 'Thiếu giờ ra', kind: 'wait' };
  if (day.state === 'MISSING_IN') return { label: 'Thiếu giờ vào', kind: 'wait' };
  if (day.state === 'ABSENT') return { label: 'Không chấm công', kind: 'bad' };
  if (day.state !== 'DONE') return { label: day.state === 'WORKING' ? 'Đang trong ca' : 'Chưa tới', kind: 'info' };
  if (day.lateMin) return { label: `Muộn ${workedText(day.lateMin)}`, kind: 'wait' };
  if (day.earlyLeaveMin) return { label: `Về sớm ${workedText(day.earlyLeaveMin)}`, kind: 'wait' };
  return null;
}

/** Các dòng giải thích công của một ngày (FR-ATT-08): giờ ca trừ muộn và về sớm (BR-10), làm thêm tính riêng. */
export function howCounted(day: WorkDay): [string, string][] {
  const { state, lateMin, earlyLeaveMin, extraMin, overtimeMin, overtimeStatus } = day;
  const worked = state === 'DONE' ? workedText(day.workedMin) : state === 'ABSENT' ? '0 giờ' : 'Chưa tính';
  const rows: [string, string][] = [['Giờ ca', workedText(minutes(day.end) - minutes(day.start))]];
  if (lateMin) rows.push(['Muộn', `– ${workedText(lateMin)}`]);
  if (earlyLeaveMin) rows.push(['Về sớm', `– ${workedText(earlyLeaveMin)}`]);
  rows.push(['Giờ công', worked]);
  if (overtimeStatus === 'APPROVED') rows.push(['Làm thêm', workedText(overtimeMin)]);
  else if (overtimeStatus) rows.push([`Làm thêm ${workedText(extraMin)}`, overtimeStatus === 'PENDING' ? 'Chờ duyệt' : 'Không được duyệt']);
  return rows;
}

const instant = (date: string, time: string) => Date.parse(`${date}T${time}:00+07:00`);

/** Xin chỉnh được khi ca đã hết và công tháng đó ở nơi đó chưa chốt. */
export const canAsk = (day: WorkDay, periods: Pick<OwnPeriod, 'branchId' | 'status'>[], now: number) =>
  now >= instant(day.date, day.end) && !periods.some((p) => p.branchId === day.branchId && p.status === 'CLOSED');

export type AskForm = { day: WorkDay | null; field: Field; time: string; reason: string };
/** `warning` không chặn gửi (FR-ATT-09). */
export function checkAsk({ day, field, time: typed, reason }: AskForm, now: number) {
  const problem = (error: string) => ({ error, warning: '' });
  if (!day) return problem('Chọn ca cần chỉnh.');
  const time = parseTime(typed);
  if (!time) return problem('Nhập giờ và phút, ví dụ 14:45.');
  const at = instant(day.date, time);
  if (at > now) return problem('Giờ này chưa tới.');
  const [came, left] = field === 'CHECK_IN' ? [at, day.checkOutAt] : [day.checkInAt, at];
  if (came && left && new Date(left) <= new Date(came)) return problem('Giờ ra phải sau giờ vào.');
  if (!reason.trim()) return problem('Ghi lý do để Quản lý duyệt.');
  const outside = time < day.start || time > day.end;
  return { error: '', warning: outside ? `Giờ này ngoài ca ${day.start} – ${day.end}. Công chỉ tính trong giờ ca.` : '' };
}

/**
 * Bước tiếp theo của bảng công (SM-07): còn việc, chờ hết tháng, gửi cho nhân viên, chờ xác nhận, chốt, đã chốt.
 */
export type Stage = 'left' | 'running' | 'toSend' | 'waiting' | 'toClose' | 'closed';
export function stageOf(period: Period): Stage {
  if (period.status === 'CLOSED') return 'closed';
  if (period.pending || period.missing) return 'left';
  if (!period.monthOver) return 'running';
  const has = (state: Confirmation) => period.people.some((p) => p.confirmation === state);
  return has('NOT_SENT') ? 'toSend' : has('WAITING') ? 'waiting' : 'toClose';
}

export const leftText = ({ pending, missing }: Pick<Period, 'pending' | 'missing'>) =>
  `Còn ${[pending ? `${pending} yêu cầu chờ duyệt` : '', missing ? `${missing} ca thiếu giờ chấm` : ''].filter(Boolean).join(' và ')} nên chưa chốt được.`;

/** Mức hiện để tham khảo như khung W-74; lương tính theo ngày nghỉ và ngày lễ thật (BR-11). */
export const overtimeRate = (date: string) => (shortDay(date) === 'CN' ? 'Ngày nghỉ 200%' : 'Ngày thường 150%');

/** Những điều cần để ý trong cả tháng. */
export const totalNotes = (t: Total) =>
  [
    t.lateCount ? `Muộn ${t.lateCount} lần, ${workedText(t.lateMin)}` : '',
    t.earlyLeaveMin ? `Về sớm ${workedText(t.earlyLeaveMin)}` : '',
    t.missing ? `Thiếu giờ chấm ${t.missing} ca` : '',
    t.absent ? `Không chấm công ${t.absent} ca` : '',
  ].filter(Boolean);
