import { z } from 'zod';

import { isPhone } from './rules.ts';
import type { Booking } from './types.ts';

/** Thời lượng là số MẪU theo storefront.md mục 5. `art` là món làm hình trên trang Dịch vụ. */
export const SERVICES = [
  { kind: 'skin', name: 'Tư vấn da', minutes: 30, icon: 'drop', art: 'serum-vitamin-c', tint: '#F5F0E6', about: 'Nhân viên xem da, gợi ý sản phẩm hợp. 30 phút, không bắt buộc mua.' },
  { kind: 'styling', name: 'Phối đồ', minutes: 45, icon: 'hanger', art: 'blazer-mot-cuc', tint: '#F4E4EB', about: 'Thử và chọn cả bộ cùng nhân viên: quần áo, túi, giày. 45 phút.' },
] as const;
export const serviceOf = (kind?: string) => SERVICES.find((s) => s.kind === kind) ?? SERVICES[0];

/** Giờ hẹn trong ngày theo Figma S-41. Mỗi khung giờ một cửa hàng đón một khách. */
export const SLOTS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '18:00', '19:00'];
/** Khách đặt được trong 6 ngày, tính cả hôm nay. */
const DAYS = 6;
/** Hủy hoặc đổi trước giờ hẹn 2 tiếng. */
const NOTICE_HOURS = 2;

const HOUR = 3_600_000;
/** Giờ hẹn là giờ Việt Nam, dù máy của khách đang để múi giờ khác. */
export const startOf = ({ date, time }: Pick<Booking, 'date' | 'time'>) => new Date(`${date}T${time}:00+07:00`);

export const bookingDays = (now: Date) =>
  Array.from({ length: DAYS }, (_, i) => new Date(now.getTime() + 7 * HOUR + i * 24 * HOUR).toISOString().slice(0, 10));

const SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const LONG = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
/** "2026-12-24" → T5, 24/12, thứ Năm 24/12/2026 */
export function dayNames(date: string) {
  const [year, month, day] = date.split('-');
  const week = new Date(date).getUTCDay();
  return { short: SHORT[week], day: `${day}/${month}`, long: `${LONG[week]} ${day}/${month}/${year}` };
}

export type Slot = { time: string; free: boolean };
/** Giờ của một ngày. Giờ đã qua thì bỏ, giờ đã hết chỗ thì khóa (US-WEB-08). */
export const slotsOf = (date: string, taken: string[], now: Date): Slot[] =>
  SLOTS.filter((time) => startOf({ date, time }) > now).map((time) => ({ time, free: !taken.includes(time) }));

export const isUpcoming = (booking: Booking, now: Date) =>
  booking.status === 'booked' && startOf(booking).getTime() + serviceOf(booking.kind).minutes * 60_000 > now.getTime();
export const canChange = (booking: Booking, now: Date) =>
  booking.status === 'booked' && startOf(booking).getTime() - now.getTime() >= NOTICE_HOURS * HOUR;

/** "15:00 ngày 24/12" */
export const whenText = ({ date, time }: Pick<Booking, 'date' | 'time'>) => `${time} ngày ${dayNames(date).day}`;

const contact = {
  name: z.string().trim().min(1, 'Nhập họ tên.').max(120, 'Họ tên dài quá.'),
  phone: z.string().refine(isPhone, 'Số điện thoại cần đủ 10 số.'),
};
export const bookingSchema = z.object({ ...contact, note: z.string().trim() });
export const messageSchema = z.object({ ...contact, text: z.string().trim().min(1, 'Nhập điều bạn muốn hỏi.') });

