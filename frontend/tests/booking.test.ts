import assert from 'node:assert/strict';
import { test } from 'node:test';

import { bookingDays, bookingSchema, canChange, dayNames, isUpcoming, messageSchema, slotsOf } from '../src/features/shop/booking.ts';
import { STORES } from '../src/features/shop/info.ts';
import { suggestSize, weightOf } from '../src/features/shop/rules.ts';
import type { Booking } from '../src/features/shop/types.ts';
import { createSaved } from '../src/lib/saved.ts';
import { createMockBooking, sampleBookings, takenTimes } from '../src/mocks/shop-booking.ts';
import { sizeChartOf } from '../src/features/shop/sizes.ts';
import { PRODUCTS } from '../src/mocks/shop.ts';

/** 08:00 thứ Tư 23/12/2026 giờ Việt Nam. */
const NOW = new Date('2026-12-23T08:00:00+07:00');
const DRAFT = { kind: 'skin', store: 'ch1', date: '2026-12-24', time: '10:00', name: 'Hồng Nhung', phone: '0912 345 678', note: '' } as const;
function setup(now = NOW) {
  const saved = createSaved<Booking[]>('b', [], () => null);
  let time = now;
  return { saved, at: (iso: string) => (time = new Date(iso)), service: createMockBooking(saved, 0, () => time) };
}

test('sáu ngày để chọn tính theo giờ Việt Nam', () => {
  assert.deepEqual(bookingDays(NOW), ['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28']);
  // 00:30 ngày 24 ở Việt Nam vẫn là ngày 23 theo giờ quốc tế.
  assert.equal(bookingDays(new Date('2026-12-24T00:30:00+07:00'))[0], '2026-12-24');
  assert.deepEqual(dayNames('2026-12-24'), { short: 'T5', day: '24/12', long: 'thứ Năm 24/12/2026' });
  assert.equal(dayNames('2026-12-27').long, 'Chủ nhật 27/12/2026');
});

test('giờ đã qua thì bỏ, giờ có người đặt thì khóa', () => {
  const slots = slotsOf('2026-12-23', ['15:00'], new Date('2026-12-23T14:00:00+07:00'));
  assert.deepEqual(slots.map((s) => s.time), ['15:00', '16:00', '18:00', '19:00']);
  assert.deepEqual(slots.filter((s) => !s.free).map((s) => s.time), ['15:00']);
  assert.deepEqual(slotsOf('2026-12-23', [], new Date('2026-12-23T19:00:00+07:00')), []);
});

test('đặt lịch: đủ số khách của giờ đó mới khóa, hủy xong thì mở lại', async () => {
  const { service, saved } = setup();
  const first = await service.book(DRAFT);
  assert.ok('booking' in first);
  assert.equal(first.booking.phone, '0912345678');
  assert.ok(!takenTimes(saved.get(), 'ch1', DRAFT.date).includes('10:00'), 'Cửa hàng 1 lúc 10:00 đón hai khách');
  assert.ok('booking' in (await service.book({ ...DRAFT, kind: 'styling' })));
  assert.ok(takenTimes(saved.get(), 'ch1', DRAFT.date).includes('10:00'));
  assert.ok('error' in (await service.book(DRAFT)), 'khách thứ ba thì hết chỗ');
  assert.ok('booking' in (await service.book({ ...DRAFT, store: 'ch3' })), 'Cửa hàng 3 giờ này đón một khách');
  assert.ok('error' in (await service.book({ ...DRAFT, store: 'ch3' })));
  assert.ok('booking' in (await service.cancel(first.booking.id)));
  assert.ok('booking' in (await service.book(DRAFT)));
});

test('không nhận kho tổng, giờ đã khóa, ngày kín, ngày ngoài 6 ngày', async () => {
  const { service } = setup();
  assert.ok(!STORES.some((s) => s.id === 'kho'));
  for (const wrong of [{ store: 'kho' }, { time: '15:00' }, { date: '2026-12-26' }, { date: '2027-01-15' }, { date: '2026-12-22' }, { time: '12:00' }]) {
    assert.ok('error' in (await service.book({ ...DRAFT, ...wrong })), JSON.stringify(wrong));
  }
});

test('đổi và hủy trước giờ hẹn 2 tiếng', async () => {
  const { service, at } = setup();
  const made = await service.book(DRAFT);
  assert.ok('booking' in made);
  const { id } = made.booking;
  assert.ok('error' in (await service.move(id, '2026-12-24', '15:00')), 'giờ mới đã có người');
  const moved = await service.move(id, '2026-12-25', '16:00');
  assert.ok('booking' in moved && moved.booking.date === '2026-12-25' && moved.booking.time === '16:00');
  assert.equal(canChange(moved.booking, new Date('2026-12-25T14:00:00+07:00')), true);
  at('2026-12-25T14:01:00+07:00');
  assert.ok('error' in (await service.move(id, '2026-12-25', '18:00')));
  assert.ok('error' in (await service.cancel(id)));
  assert.equal(isUpcoming(moved.booking, new Date('2026-12-25T16:20:00+07:00')), true);
  assert.equal(isUpcoming(moved.booking, new Date('2026-12-25T16:30:00+07:00')), false);
});

test('lịch mẫu là ngày mai và không trùng giờ đã khóa sẵn', () => {
  const [sample] = sampleBookings(NOW);
  assert.equal(sample.date, '2026-12-24');
  assert.ok(!takenTimes([], sample.store, sample.date).includes(sample.time));
});

test('đặt lịch và nhắn tin cần tên, số điện thoại', () => {
  assert.equal(bookingSchema.safeParse({ name: 'Mai Lan', phone: '0934 000 512', note: '' }).success, true);
  assert.equal(bookingSchema.safeParse({ name: ' ', phone: '0934', note: '' }).success, false);
  assert.equal(messageSchema.safeParse({ name: 'Mai Lan', phone: '0934000512', text: ' ' }).success, false);
});

test('bảng size và gợi ý size nói cùng một mốc cân nặng', () => {
  assert.deepEqual(['XS', 'S', 'M', 'L', 'XL'].map(weightOf), ['Dưới 42 kg', '42 – 47 kg', '48 – 53 kg', '54 – 59 kg', 'Từ 60 kg']);
  const all = ['XS', 'S', 'M', 'L', 'XL'];
  for (const [kg, size] of [[41, 'XS'], [42, 'S'], [48, 'M'], [53, 'M'], [54, 'L'], [60, 'XL']] as const) assert.equal(suggestSize(160, kg, all), size);
  const skirt = PRODUCTS.find((p) => p.kind === 'Chân váy')!;
  assert.deepEqual(sizeChartOf(skirt)?.rows.M, [68, 92, 98]);
});
