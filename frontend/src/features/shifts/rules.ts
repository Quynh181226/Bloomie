import type { Role } from '../auth/types.ts';
import { addDays, dayMonth, minutes, parseTime, shortDay, totalHours, weekOf } from '../tasks/rules.ts';
import type { Free, FreeChoice, FreeDay, OwnShift, Person, Shift, ShiftTemplate, Week } from './types.ts';

// DOC-16 dòng 35, 36: Quản lý xếp lịch, Chủ chỉ xem. Server vẫn kiểm mỗi lần gọi (Q1).
export const canArrange = (roles: Role[]) => roles.includes('manager');

/** Nhân viên bán thời gian: mỗi ngày 4 đến 8 tiếng, trong khoảng này (BR-34). */
const OPENING = '06:45';
const CLOSING = '22:45';
const SHORTEST = 4 * 60;
const LONGEST = 8 * 60;

const HALF_TYPED = (example: string) => `Nhập giờ và phút, ví dụ ${example}.`;
const BACKWARDS = 'Giờ kết thúc phải sau giờ bắt đầu.';

type Span = { start: string; end: string };
export const span = ({ start, end }: Span) => `${start} – ${end}`;
const length = ({ start, end }: Span) => minutes(end) - minutes(start);
const overlap = (a: Span, b: Span) => Math.min(minutes(a.end), minutes(b.end)) - Math.max(minutes(a.start), minutes(b.start));
const readable = (total: number) => `${Math.floor(total / 60)} tiếng${total % 60 ? ` ${total % 60} phút` : ''}`;
export const duration = (start: string, end: string) => readable(length({ start, end }));

export const dayNumber = (day: string) => `${shortDay(day)} ${day.slice(8)}`;
/** "Bùi Khánh Linh" → "Linh" */
export const firstName = (name: string) => name.split(' ').at(-1)!;

/** Chữ trong ô lưới: ca chính ghi tên, ca ngắn và giờ riêng ghi giờ. */
export const cellText = (shift: Shift, templates: ShiftTemplate[]) =>
  shift.name && templates.find((t) => t.id === shift.templateId)?.kind !== 'SHORT' ? shift.name : span(shift);

/** Một khung giờ có ít người hơn định mức. */
export type Gap = Span & { date: string; templateId: string; have: number; need: number };

const needOn = (template: ShiftTemplate, day: string) =>
  (['T7', 'CN'].includes(shortDay(day)) ? template.weekend : template.weekday) ?? 0;

/** Cắt một ca chính tại mọi lúc có người vào hoặc về, đếm người của từng đoạn. */
function slots(template: ShiftTemplate, shifts: Shift[], day: string) {
  const own = shifts.filter((s) => s.date === day);
  const inside = own.flatMap((s) => [s.start, s.end]).filter((at) => template.start < at && at < template.end);
  const marks = [...new Set([template.start, ...inside, template.end])].sort();
  return marks.slice(1).map((end, i) => {
    const start = marks[i];
    return { start, end, have: new Set(own.filter((s) => s.start <= start && s.end >= end).map((s) => s.employeeId)).size };
  });
}

function gapsOf(template: ShiftTemplate, shifts: Shift[], day: string) {
  const need = needOn(template, day);
  const gaps: Gap[] = [];
  for (const slot of slots(template, shifts, day).filter((s) => s.have < need)) {
    const last = gaps.at(-1);
    if (last && last.end === slot.start && last.have === slot.have) last.end = slot.end;
    else gaps.push({ ...slot, date: day, templateId: template.id, need });
  }
  return gaps;
}

/** Người đang làm mới tính vào định mức, giống server. */
export const staffed = (week: Week) => week.shifts.filter((s) => week.people.some((p) => p.id === s.employeeId && p.working));

const mainShifts = (templates: ShiftTemplate[]) => templates.filter((t) => t.kind === 'MAIN');

/** BR-35: mọi khung giờ thiếu người trong tuần. */
export const findGaps = (templates: ShiftTemplate[], shifts: Shift[], monday: string) =>
  weekOf(monday).flatMap((day) => mainShifts(templates).flatMap((t) => gapsOf(t, shifts, day)));

/** Ô ở hai dòng cuối lưới: "4/4 đủ", "Thiếu 1", "Thiếu 1 từ 18:45". */
export function coverage(template: ShiftTemplate, shifts: Shift[], day: string) {
  const gaps = gapsOf(template, shifts, day);
  if (!gaps.length) {
    const have = Math.min(...slots(template, shifts, day).map((s) => s.have));
    return { label: `${have}/${needOn(template, day)} đủ`, enough: true };
  }
  const [from, to] = [gaps[0].start, gaps.at(-1)!.end];
  const when = from > template.start ? ` từ ${from}` : to < template.end ? ` đến ${to}` : '';
  return { label: `Thiếu ${Math.max(...gaps.map((g) => g.need - g.have))}${when}`, enough: false };
}

export const gapText = (g: Gap) => `${dayNumber(g.date)} từ ${g.start} đến ${g.end} thiếu ${g.need - g.have} người (${g.have}/${g.need})`;

export function gapSummary(gaps: Gap[]) {
  const told = gaps.slice(0, 2).map(gapText);
  if (gaps.length > 2) told.push(`và ${gaps.length - 2} khung giờ khác`);
  return told.join('; ');
}

type Wanted = {
  person: Person;
  start: string;
  end: string;
  /** Ca khác của người đó trong cùng ngày. */
  others: Shift[];
  free?: Free;
  /** Tuần này đã có người gửi giờ rảnh. Chưa ai gửi thì không nhắc từng người. */
  registering: boolean;
};

/** Lỗi thì không lưu được, cảnh báo thì vẫn lưu được (FR-SHF-03). */
export function checkHours({ person, start: from, end: to, others, free, registering }: Wanted): { error?: string; warning?: string } {
  const [start, end] = [parseTime(from), parseTime(to)];
  if (!start || !end) return { error: HALF_TYPED('17:00') };
  if (start >= end) return { error: BACKWARDS };
  const wanted = { start, end };
  const name = firstName(person.name);
  const clash = others.find((s) => overlap(s, wanted) > 0);
  if (clash) return { error: `${name} đã có ca ${span(clash)}, trùng giờ với ca này.` };
  if (person.employment === 'part') {
    if (start < OPENING || end > CLOSING) return { error: `Nhân viên bán thời gian làm trong khoảng ${OPENING} đến ${CLOSING}.` };
    const rule = 'Mỗi ngày nhân viên bán thời gian làm từ 4 đến 8 tiếng.';
    if (length(wanted) < SHORTEST) return { error: `Mới ${readable(length(wanted))}. ${rule}` };
    const total = others.reduce((sum, s) => sum + length(s), length(wanted));
    if (total > LONGEST) return { error: `Cả ngày ${readable(total)}. ${rule}` };
  }
  const still = `Vẫn xếp được, nhưng hãy hỏi ${name} trước.`;
  if (!free) return registering ? { warning: `${name} chưa đăng ký giờ rảnh ngày này. ${still}` } : {};
  const [early, late] = [start < free.start, end > free.end];
  if (!early && !late) return {};
  return { warning: `${name} chỉ rảnh ${early && late ? span(free) : early ? `từ ${free.start}` : `đến ${free.end}`}. ${still}` };
}

/** Ca mẫu đưa ra để chọn: ai đã gửi giờ rảnh thì chỉ lấy ca nằm trong đó từ 4 tiếng trở lên. */
export const offered = (templates: ShiftTemplate[], person: Person, free?: Free) =>
  templates.filter((t) => !free || (overlap(t, free) >= SHORTEST && (person.employment === 'full' || t.kind === 'SHORT')));

/** Ca chọn sẵn: lấp được nhiều giờ thiếu nhất, bằng nhau thì lấy ca ngắn hơn. */
export function suggest(templates: ShiftTemplate[], gaps: Gap[]) {
  const filled = (t: ShiftTemplate) => gaps.reduce((sum, g) => sum + Math.max(0, overlap(t, g)), 0);
  return templates.toSorted((a, b) => filled(b) - filled(a) || (gaps.length ? length(a) - length(b) : 0))[0];
}

/** Ô gõ trong hộp ca mẫu, định mức còn là chữ. */
export type TemplateForm = { name: string; kind: ShiftTemplate['kind']; start: string; end: string; weekday: string; weekend: string };
export type TemplateErrors = Partial<Record<keyof TemplateForm, string>>;

export function checkTemplate({ name, kind, start: from, end: to, weekday, weekend }: TemplateForm, otherNames: string[]) {
  const errors: TemplateErrors = {};
  const same = name.trim().toLowerCase();
  if (!same) errors.name = 'Hãy nhập tên ca';
  else if (otherNames.some((other) => other.toLowerCase() === same)) errors.name = 'Đã có ca mẫu tên này';
  const [start, end] = [parseTime(from), parseTime(to)];
  if (!start) errors.start = 'Nhập giờ và phút, ví dụ 06:45';
  if (!end) errors.end = 'Nhập giờ và phút, ví dụ 14:45';
  if (start && end) {
    const total = length({ start, end });
    if (total <= 0) errors.end = 'Giờ kết thúc phải sau giờ bắt đầu';
    else if (kind === 'SHORT' && (total < SHORTEST || total > LONGEST)) {
      errors.end = `Ca ngắn dài từ 4 đến 8 tiếng, ca này ${total < SHORTEST ? 'mới ' : ''}${readable(total)}`;
    }
  }
  if (kind === 'MAIN') {
    if (!Number(weekday)) errors.weekday = 'Cần ít nhất 1 người';
    if (!Number(weekend)) errors.weekend = 'Cần ít nhất 1 người';
  }
  return errors;
}

/** Dòng nhắc trong lúc nhân viên gửi giờ rảnh cho tuần đang xem: từ thứ Hai đến hết thứ Bảy tuần trước đó. */
export function registration(people: Person[], availability: Free[], monday: string, today: string) {
  const last = addDays(monday, -2);
  if (!availability.length || today < addDays(monday, -7) || today > last) return null;
  const missing = people.filter((p) => !availability.some((a) => a.employeeId === p.id));
  const rest = missing.length === 1 ? `, ${missing[0].name} chưa gửi` : '';
  return `Đăng ký giờ rảnh mở đến hết ${shortDay(last)} ${dayMonth(last)}. ${people.length - missing.length}/${people.length} nhân viên đã gửi${rest}.`;
}

// ───── App nhân viên: M-10, M-11 ─────

// DOC-16 dòng 37: ai có ca đều đăng ký giờ rảnh, Chủ thì không (D-081).
export const hasShifts = (roles: Role[]) => roles.some((role) => role !== 'owner');

const hoursOnly = (s: Span) => `${span(s)} · ${duration(s.start, s.end).replace(' phút', '')}`;
/** "13:00 – 19:00 · 6 tiếng" */
export const freeText = hoursOnly;
/** "Sáng 06:45 – 14:45", ca không tên thì "14:45 – 18:45 · 4 tiếng" */
export const ownText = (s: Pick<OwnShift, 'name' | 'start' | 'end'>) => (s.name ? `${s.name} ${span(s)}` : hoursOnly(s));
/** Ca trước khi đổi, không có ca nào là nghỉ. */
export const beforeText = (shifts: Pick<OwnShift, 'name' | 'start' | 'end'>[]) => shifts.map(ownText).join(', ') || 'Nghỉ';
export const ownHours = (shifts: Span[]) => String(totalHours(shifts)).replace('.', ',');

/** BR-34: lỗi của giờ rảnh một ngày, đúng thì chuỗi rỗng. */
export function checkFree(from: string, to: string) {
  const [start, end] = [parseTime(from), parseTime(to)];
  if (!start || !end) return HALF_TYPED('13:00');
  if (start >= end) return BACKWARDS;
  const total = length({ start, end });
  return total < SHORTEST ? `Mới ${readable(total)}. Mỗi ngày cần rảnh ít nhất 4 tiếng.` : '';
}

export const OWN_HOURS = 'Giờ riêng';
/** Người làm hai nơi mà ca trùng tên thì giữ ca đầu, giờ kia nhập ở Giờ riêng. */
export const freeChoices = (templates: FreeChoice[]) =>
  [{ name: 'Cả ngày', start: OPENING, end: CLOSING }, ...templates].filter((c, i, all) => all.findIndex((o) => o.name === c.name) === i);
export const freeChoice = (choices: FreeChoice[], { start, end }: Span) =>
  choices.find((c) => c.start === start && c.end === end)?.name ?? OWN_HOURS;

/** Đổi giờ rảnh của một ngày, `null` là bỏ ngày đó. */
export const setDay = (days: FreeDay[], date: string, next: FreeDay | null) =>
  [...days.filter((d) => d.date !== date), ...(next ? [next] : [])].sort((a, b) => a.date.localeCompare(b.date));

const sameDays = (a: FreeDay[], b: FreeDay[]) =>
  a.length === b.length && a.every((d, i) => d.date === b[i].date && d.start === b[i].start && d.end === b[i].end);

/** Nút gửi của M-11: `days` đang chọn, `sent` đã gửi lần trước. */
export function sendLabel(days: FreeDay[], sent: FreeDay[]) {
  if (!sent.length) return days.length ? { label: `Gửi đăng ký · ${days.length} ngày`, ready: true } : { label: 'Thêm ít nhất một ngày', ready: false };
  if (sameDays(days, sent)) return { label: 'Cập nhật đăng ký', ready: false };
  return { label: days.length ? `Cập nhật đăng ký · ${days.length} ngày` : 'Rút đăng ký', ready: true };
}
