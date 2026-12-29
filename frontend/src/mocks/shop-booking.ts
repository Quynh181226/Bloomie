import { bookingDays, canChange, SLOTS, slotsOf, whenText } from '../features/shop/booking.ts';
import { STORES } from '../features/shop/info.ts';
import { cleanPhone } from '../features/shop/rules.ts';
import type { Booking, BookingService } from '../features/shop/types.ts';
import type { Saved } from '../lib/saved.ts';

/**
 * DỮ LIỆU GIẢ: số khách đón được ở từng giờ, theo thứ tự trong SLOTS. Tùy cửa hàng và lúc đó có mấy người tư vấn, 0 là khóa.
 * Cửa hàng 1 kín cả thứ Bảy để xem trạng thái hết chỗ. Nối server thì lấy theo lịch hẹn W-24.
 */
const SEATS: Record<string, number[]> = { ch1: [2, 2, 0, 1, 0, 1, 2, 2], ch2: [0, 1, 1, 1, 1, 0, 2, 2], ch3: [1, 1, 1, 0, 1, 1, 1, 1] };

/** Các giờ đã đủ khách. */
export function takenTimes(bookings: Booking[], store: string, date: string): string[] {
  if (store === 'ch1' && new Date(date).getUTCDay() === 6) return SLOTS;
  const booked = (time: string) => bookings.filter((b) => b.status === 'booked' && b.store === store && b.date === date && b.time === time).length;
  return SLOTS.filter((time, i) => booked(time) >= (SEATS[store]?.[i] ?? 0));
}

/** Một lịch hẹn ngày mai của tài khoản mẫu. */
export const sampleBookings = (now: Date): Booking[] => [
  {
    id: 'mau-1', kind: 'skin', store: 'ch2', date: bookingDays(now)[1], time: '15:00', name: 'Mai Lan', phone: '0934000512',
    note: 'Da hay đỏ khi đổi kem dưỡng', status: 'booked', owner: 'mailan@example.com',
  },
];

/** Server giả cho lịch hẹn, lưu trong trình duyệt của người đang xem. */
export function createMockBooking(saved: Saved<Booking[]>, delay = 0, clock = () => new Date()): BookingService {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const free = (store: string, date: string, time: string) =>
    bookingDays(clock()).includes(date) && slotsOf(date, takenTimes(saved.get(), store, date), clock()).some((s) => s.time === time && s.free);
  const gone = (date: string, time: string) => ({ error: `Giờ ${whenText({ date, time })} vừa hết chỗ. Chọn giờ khác.` });
  const change = (id: string, next: Partial<Booking>) => {
    saved.set(saved.get().map((b) => (b.id === id ? { ...b, ...next } : b)));
    return { booking: saved.get().find((b) => b.id === id)! };
  };
  const late = (id: string) => {
    const booking = saved.get().find((b) => b.id === id);
    return booking && canChange(booking, clock()) ? null : { error: 'Còn dưới 2 tiếng là tới giờ hẹn nên không đổi hoặc hủy trên web được.' };
  };

  return {
    async book(draft) {
      await wait();
      // Kho tổng không tiếp khách nên không nhận lịch hẹn.
      if (!STORES.some((s) => s.id === draft.store)) return { error: 'Chọn một trong 3 cửa hàng.' };
      if (!free(draft.store, draft.date, draft.time)) return gone(draft.date, draft.time);
      const booking: Booking = { ...draft, id: crypto.randomUUID(), phone: cleanPhone(draft.phone), status: 'booked' };
      saved.set([...saved.get(), booking]);
      return { booking };
    },
    async move(id, date, time) {
      await wait();
      const problem = late(id);
      if (problem) return problem;
      return free(saved.get().find((b) => b.id === id)!.store, date, time) ? change(id, { date, time }) : gone(date, time);
    },
    async cancel(id) {
      await wait();
      return late(id) ?? change(id, { status: 'cancelled' });
    },
  };
}
