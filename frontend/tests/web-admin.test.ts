import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createWebAdmin } from '../src/features/web-admin/api-service.ts';
import {
  canSeeOrders, canWorkOrders, checkPromo, dayEnd, dayStart, findOrders, hasPhone, isBlocked, isClosed, lastDay, moved, nextStep, productState, promoGives, promoState, stateOf,
} from '../src/features/web-admin/rules.ts';
import type { AdminPromo, WebOrder } from '../src/features/web-admin/types.ts';
import { createApi } from '../src/lib/api.ts';
import { createMockWebAdmin } from '../src/mocks/web-admin.ts';
import { fakeGateway, memoryVault } from './server.ts';

const NOW = new Date('2026-12-25T10:00:00+07:00');
const [store, warehouse] = [{ kind: 'store' }, { kind: 'warehouse' }];
const order = (next: Partial<WebOrder>): WebOrder => ({
  id: 'o1', code: 'DO-0150', createdAt: '2026-12-24T03:00:00Z', payment: 'COD', status: 'NEW', paidAt: null, cancelReason: null, carrier: null,
  receiver: { name: 'Mai Lan', phone: '0934000512', province: 'Hà Nội', ward: '', street: '', note: '' }, email: null, items: [], codes: [], subtotal: 0, discount: 0, shipping: 0,
  total: 0, restockedAt: null, refundDue: false, refundedAt: null, refundReference: null, events: [], ...next,
});
const promo = (next: Partial<AdminPromo>): AdminPromo => ({
  id: 'p1', code: 'TET2027', kind: 'DISCOUNT', percent: null, amount: 50_000, minOrder: 0, industries: [], startsAt: '2026-12-01T00:00:00+07:00', endsAt: '2027-01-01T00:00:00+07:00',
  maxUses: null, used: 0, active: true, ...next,
});

test('đơn website: Chủ chỉ xem, người được gán Kho tổng mới xử lý', () => {
  assert.ok(canSeeOrders({ roles: ['owner'], places: [store, warehouse] }) && !canWorkOrders({ roles: ['owner'], places: [store, warehouse] }));
  assert.ok(canWorkOrders({ roles: ['staff'], places: [warehouse] }) && canWorkOrders({ roles: ['manager'], places: [store, warehouse] }));
  assert.ok(!canSeeOrders({ roles: ['manager'], places: [store] }));
});

test('việc kế tiếp của đơn theo trạng thái và tiền', () => {
  assert.equal(nextStep(order({}))?.step, 'pack');
  assert.equal(nextStep(order({ payment: 'TRANSFER' }))?.step, 'paid');
  assert.equal(nextStep(order({ status: 'PACKING' }))?.step, 'ship');
  assert.equal(nextStep(order({ status: 'SHIPPING' }))?.step, 'result');
  assert.equal(nextStep(order({ status: 'RETURNED' }))?.step, 'restock');
  assert.equal(nextStep(order({ status: 'RETURNED', restockedAt: '2026-12-24T03:00:00Z' })), null);
  assert.equal(nextStep(order({ status: 'CANCELLED', refundDue: true }))?.step, 'refund');
  assert.equal(nextStep(order({ status: 'COMPLETED' })), null);
  assert.equal(stateOf(order({ payment: 'TRANSFER' })), 'WAITING');
});

test('tìm đơn theo mã, tên không dấu, số điện thoại, mã vận đơn và ngày', () => {
  const orders = [order({}), order({ id: 'o2', code: 'DO-0120', createdAt: '2026-12-01T03:00:00Z', carrier: { name: 'GHN', code: 'VD-88' } })];
  const find = (text: string, days = 0) => findOrders(orders, { text, status: 'ALL', days }, NOW).map((o) => o.id);
  assert.deepEqual(find('0150'), ['o1']);
  assert.deepEqual(find('mai lan'), ['o1', 'o2']);
  assert.deepEqual(find('0934 000 512'), ['o1', 'o2']);
  assert.deepEqual(find('vd-88'), ['o2']);
  assert.deepEqual(find('', 7), ['o1']);
});

test('hàng trên website: thiếu ảnh, tạm hết, đang ẩn', () => {
  const p = { online: true, available: 3, photos: ['x'], details: {} } as unknown as Parameters<typeof productState>[0];
  assert.equal(productState(p), 'ON');
  assert.equal(productState({ ...p, available: 0 }), 'OUT');
  assert.equal(productState({ ...p, online: false }), 'OFF');
  assert.equal(productState({ ...p, online: false, photos: [] }), 'NO_PHOTO');
});

test('nhận ra số điện thoại trong đánh giá', () => {
  assert.ok(hasPhone('gọi mình 0934 000 512 nhé') && hasPhone('+84934000512'));
  assert.ok(!hasPhone('mình 1m60, 51 kg') && !hasPhone('giá 459000') && !hasPhone(null));
});

test('mã giảm giá: trạng thái, mức giảm và lỗi nhập', () => {
  assert.equal(promoState(promo({}), NOW), 'ON');
  assert.equal(promoState(promo({ startsAt: '2026-12-26T00:00:00+07:00' }), NOW), 'SOON');
  assert.equal(promoState(promo({ endsAt: '2026-12-25T00:00:00+07:00' }), NOW), 'OVER');
  assert.equal(promoState(promo({ maxUses: 5, used: 5 }), NOW), 'OVER');
  assert.equal(promoState(promo({ active: false }), NOW), 'STOPPED');
  assert.equal(promoGives(promo({ percent: 12.5, amount: null })), '12,5%');
  assert.deepEqual(checkPromo(promo({ code: 'NEW1' }), [promo({})]), {});
  assert.deepEqual(Object.keys(checkPromo(promo({}), [promo({})])), ['code']);
  assert.deepEqual(Object.keys(checkPromo({ ...promo({ code: 'X', amount: null }), startsAt: null, endsAt: null }, [])), ['code', 'value', 'startsAt', 'endsAt']);
});

test('ngày kết thúc của mã tính hết ngày đó', () => {
  assert.equal(dayStart('2026-12-31'), '2026-12-30T17:00:00.000Z');
  assert.equal(dayEnd('2026-12-31'), '2026-12-31T17:00:00.000Z');
  assert.equal(lastDay(dayEnd('2026-12-31')!), '31/12/2026');
});

test('khóa khung giờ tính cả giờ cuối, trang chủ đổi thứ tự khối, website tự mở lại', () => {
  const blocks = [{ id: 'b', day: '2026-12-26', from: '14:00', to: '16:00', reason: 'Họp' }];
  assert.ok(isBlocked(blocks, '2026-12-26', '16:00') && !isBlocked(blocks, '2026-12-26', '18:00') && !isBlocked(blocks, '2026-12-27', '15:00'));
  assert.deepEqual(moved(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b']);
  assert.ok(isClosed('2026-12-26T01:00:00Z', NOW) && !isClosed('2026-12-25T01:00:00Z', NOW) && !isClosed(null, NOW));
});

test('gọi đúng đường của server, giờ hẹn bỏ phần giây', async (t) => {
  const gate = await fakeGateway(t, ({ route }) => {
    if (route.includes('/bookings?')) {
      return [200, { bookings: [{ id: 'b1', time: '09:00:00' }], seats: [{ time: '10:00:00', seats: 2 }], blocks: [{ id: 'k', day: '2026-12-26', from: '09:00:00', to: '11:00:00', reason: 'Họp' }] }];
    }
    if (route.includes('branches/')) return [200, [{ id: 'u1', name: 'Vy', working: true }, { id: 'u2', name: 'Cũ', working: false }]];
    if (route.endsWith('web-home')) return [200, { home: null }];
    return [204];
  });
  const api = createApi(gate.url, memoryVault());
  api.open({ accessToken: 'a', refreshToken: 'r' });
  const admin = createWebAdmin(api);
  const board = await admin.board('ch1');
  assert.deepEqual([board.bookings[0].time, board.seats[0].time, board.blocks[0].to], ['09:00', '10:00', '11:00']);
  assert.deepEqual(await admin.people('ch1'), [{ id: 'u1', name: 'Vy' }]);
  assert.equal((await admin.home('')).blocks.length, 9);
  await admin.orderStep('o1', 'ship', { carrier: 'GHN', trackingNo: 'VD-1' });
  await admin.ticketStep('t1', 'bank-wrong', undefined);
  const [ship, wrong] = gate.seen.slice(-2);
  assert.equal(ship.route, 'POST /api/commerce/v1/web-orders/o1/ship');
  assert.deepEqual(ship.body, { carrier: 'GHN', trackingNo: 'VD-1' });
  assert.equal(wrong.route, 'POST /api/commerce/v1/web-returns/t1/bank-wrong');
});

test('dữ liệu giả đi trọn một đơn và một phiếu trả', async () => {
  const admin = createMockWebAdmin();
  const state = async (id: string) => (await admin.orders('')).orders.find((o) => o.id === id)!.status;
  await admin.orderStep('DO-0148', 'pack', undefined);
  await admin.orderStep('DO-0148', 'ship', { carrier: 'GHN', trackingNo: 'VD-1' });
  await admin.orderStep('DO-0148', 'complete', undefined);
  assert.equal(await state('DO-0148'), 'COMPLETED');
  await admin.ticketStep('TH-0038', 'receive', { branchId: 'ch1' });
  await admin.ticketStep('TH-0038', 'inspect', { asDescribed: true, note: '', lines: [] });
  assert.equal((await admin.tickets('')).find((one) => one.id === 'TH-0038')!.status, 'AWAITING_REFUND');
});
