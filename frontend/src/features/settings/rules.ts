import type { Place } from '../auth/types.ts';
import { money } from '../../lib/format.ts';
import type { General, Holiday, HolidayDraft, NumberKey, ReturnPolicy, RoleSet } from './types.ts';

/** Khoảng nhập được của từng ô. Các mức chặn này là giả định, PO chưa chốt. */
const LIMITS: Record<NumberKey, [min: number, max: number]> = {
  discountPct: [0, 100],
  nearExpiryDays: [1, 365],
  receivingMinDays: [0, 365],
  lateGraceMin: [0, 60],
  cashGap: [0, 10_000_000],
  earlyMin: [0, 120],
  lateCount: [1, 31],
  gapCount: [1, 31],
  autoLockMin: [1, 60],
  photoDays: [1, 365],
  floatKeep: [0, 10_000_000],
  floatGap: [0, 10_000_000],
};

export type GeneralErrors = Partial<Record<keyof General, string>>;

export function checkSettings(general: General): GeneralErrors {
  const errors: GeneralErrors = {};
  for (const [key, [min, max]] of Object.entries(LIMITS) as [NumberKey, [number, number]][]) {
    const value = general[key];
    const show = max > 1000 ? money : String;
    if (value === null || value < min || value > max) errors[key] = `Nhập từ ${show(min)} đến ${show(max)}`;
  }
  // BR-40: khoảng cho phép là mức để lại ± mức được lệch.
  if (!errors.floatKeep && !errors.floatGap && general.floatGap! >= general.floatKeep!)
    errors.floatGap = 'Phải nhỏ hơn mức để lại két';
  if (!general.shopName.trim()) errors.shopName = 'Nhập tên cửa hàng';
  return errors;
}

/** Các mục khác với bản đang dùng. */
export const changedKeys = <T extends object>(saved: T, draft: T) =>
  (Object.keys(draft) as (keyof T)[]).filter((key) => JSON.stringify(saved[key]) !== JSON.stringify(draft[key]));

/** Gõ "01092027" ra "01/09/2027". Dấu gạch cuối không giữ lại để phím xóa chạy được. */
export function formatDateTyping(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

/** "01/09/2027" → "2027-09-01", null khi không phải ngày có thật. */
export function parseDate(text: string) {
  const parts = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!parts) return null;
  const [, day, month, year] = parts;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const iso = `${year}-${month}-${day}`;
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : null;
}

/** Hai ngày cùng năm thì chỉ ghi năm một lần. */
export function showRange(from: string, to: string) {
  const show = (iso: string) => iso.split('-').reverse().join('/');
  if (from === to) return show(from);
  return `${from.slice(0, 4) === to.slice(0, 4) ? show(from).slice(0, 5) : show(from)} – ${show(to)}`;
}

/** Hệ số ngày lễ thấp nhất theo luật (BR-17). */
export const MIN_HOLIDAY_RATE = 300;
const BAD_DATE = 'Nhập ngày có thật, ví dụ 01/09/2027';

export type HolidayErrors = Partial<Record<keyof HolidayDraft, string>>;

/** `self` là mã của ngày lễ đang sửa. */
export function checkHoliday(draft: HolidayDraft, list: Holiday[], self?: string): HolidayErrors {
  const errors: HolidayErrors = {};
  if (!draft.name.trim()) errors.name = 'Nhập tên ngày lễ';
  const from = parseDate(draft.from);
  const to = parseDate(draft.to);
  if (!from) errors.from = BAD_DATE;
  if (!to) errors.to = BAD_DATE;
  if (from && to) {
    const clash = list.find((h) => h.id !== self && h.from <= to && h.to >= from);
    if (to < from) errors.to = 'Không được trước ngày bắt đầu';
    else if (clash) errors.from = `Trùng với ${clash.name}`;
  }
  if (!/^\d{1,4}$/.test(draft.rate) || Number(draft.rate) < MIN_HOLIDAY_RATE)
    errors.rate = `Không thấp hơn ${MIN_HOLIDAY_RATE}%`;
  return errors;
}

export type ReturnErrors = Partial<Record<keyof ReturnPolicy, string>>;

/** Hết hạn hoàn tiền thì vẫn còn được đổi món (BR-05). */
export function checkReturns(policy: ReturnPolicy): ReturnErrors {
  const short = 'Không được ngắn hơn hạn hoàn tiền';
  return {
    ...(Number(policy.storeExchange) < Number(policy.storeRefund) && { storeExchange: short }),
    ...(Number(policy.webExchange) < Number(policy.webRefund) && { webExchange: short }),
  };
}

/** Mỗi vai trò một dòng, theo thứ tự các nơi. */
export const roleLines = ({ owner, at }: RoleSet, places: Place[]) => [
  ...(owner ? ['Chủ'] : []),
  ...places.filter((p) => at[p.id]).map((p) => `${at[p.id] === 'manager' ? 'Quản lý' : 'Nhân viên'} ${p.name}`),
];

/** Lỗi khi gán vai trò, chuỗi rỗng là lưu được. */
export function checkRoles({ owner, at }: RoleSet, isSelf: boolean) {
  if (isSelf && !owner) return 'Bạn không thể tự bỏ vai trò Chủ của mình.';
  if (!owner && !Object.keys(at).length)
    return 'Chọn vai trò ở ít nhất một nơi. Người đã nghỉ thì đặt Ngừng làm việc ở trang Nhân sự.';
  return '';
}
