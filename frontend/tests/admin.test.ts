import assert from 'node:assert/strict';
import { test } from 'node:test';

import { homeOf, menuOf } from '../src/features/admin/menu.ts';
import type { User } from '../src/features/auth/types.ts';
import { dashboardOf } from '../src/mocks/dashboard.ts';
import { mockPlaceId, PLACES } from '../src/mocks/places.ts';

const [store1, , , warehouse] = PLACES;
const who = (roles: User['roles'], places: User['places']): User => ({ id: 'x', name: 'Người Thử', roles, places });
const slugs = (user: User) => menuOf(user).map((m) => m.slug);

test('chỉ Chủ thấy Lương và Cài đặt', () => {
  const owner = slugs(who(['owner'], []));
  const manager = slugs(who(['manager'], [store1]));
  assert.ok(owner.includes('payroll') && owner.includes('settings'));
  assert.ok(!manager.includes('payroll') && !manager.includes('settings'));
  assert.ok(manager.includes('attendance'));
});

test('Nhân viên bán hàng, nhận hàng, xem kho; không thấy phần quản lý', () => {
  const staff = slugs(who(['staff'], [store1]));
  for (const slug of ['sales', 'purchasing', 'inventory', 'orders']) assert.ok(staff.includes(slug), slug);
  for (const slug of ['dashboard', 'staff', 'shifts', 'attendance', 'reports']) assert.ok(!staff.includes(slug), slug);
});

test('kho tổng không có quầy: người chỉ làm ở đó không thấy Bán hàng', () => {
  assert.ok(!slugs(who(['staff'], [warehouse])).includes('sales'));
  assert.ok(slugs(who(['staff'], [warehouse, store1])).includes('sales'));
});

test('trang đầu tiên theo vai trò và nơi làm', () => {
  assert.equal(homeOf(who(['owner'], [])), '/admin/dashboard');
  assert.equal(homeOf(who(['manager'], [store1])), '/admin/dashboard');
  assert.equal(homeOf(who(['staff'], [store1])), '/admin/sales');
  assert.equal(homeOf(who(['staff'], [warehouse])), '/admin/inventory');
});

test('Bloomie có 3 cửa hàng và 1 kho tổng', () => {
  assert.deepEqual(
    PLACES.map((p) => p.kind),
    ['store', 'store', 'store', 'warehouse'],
  );
});

test('số liệu mẫu vẫn hiện khi nơi làm lấy từ server', () => {
  const real = (name: string, kind: 'store' | 'warehouse') => ({ id: 'uuid', name, short: name, kind });
  assert.equal(mockPlaceId(null), null);
  assert.equal(mockPlaceId(real('Cửa hàng 2', 'store')), 'ch2');
  assert.equal(mockPlaceId(real('Kho Long Biên', 'warehouse')), 'kho');
});

test('Tổng quan: cộng từng nơi bằng đúng số của tất cả', () => {
  const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
  const all = dashboardOf(null);
  const each = PLACES.map((p) => dashboardOf(p.id));
  assert.equal(all.revenue, 12_480_000);
  assert.equal(sum(each.map((d) => d.revenue)), all.revenue);
  assert.equal(sum(each.map((d) => d.orders)), all.orders);
  assert.equal(sum(each.map((d) => d.low + d.expiring)), all.low + all.expiring);
  for (const d of [all, ...each]) assert.equal(sum(d.hours.map((h) => h.amount)), d.revenue);
  all.best.forEach((b, i) => assert.equal(sum(each.map((d) => d.best[i].amount)), b.amount));
});
