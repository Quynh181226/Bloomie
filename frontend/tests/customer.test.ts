import assert from 'node:assert/strict';
import { test } from 'node:test';

import { blocksDelete, registerSchema, removeAddress, safeNext, saveAddress } from '../src/features/shop/account.ts';
import type { Address } from '../src/features/shop/types.ts';
import { createSaved } from '../src/lib/saved.ts';
import { createMockCustomers, CUSTOMER_CODE, CUSTOMER_PASSWORD, SAMPLE_CUSTOMERS, type SavedCustomer } from '../src/mocks/shop-accounts.ts';
import { sampleShop } from '../src/mocks/shop-orders.ts';

const EMAIL = 'mailan@example.com';
const NEW = { name: 'Hồng Nhung', email: 'nhung@example.com', password: 'matkhau2026' };
function setup() {
  const accounts = createSaved<SavedCustomer[]>('a', SAMPLE_CUSTOMERS, () => null);
  const session = createSaved<string>('s', '', () => null);
  let now = Date.now();
  return { accounts, session, later: (minutes: number) => (now += minutes * 60_000), service: createMockCustomers(accounts, session, 0, () => now) };
}

test('đăng nhập: sai không nói sai ô nào, sai 5 lần thì khóa 15 phút', async () => {
  const { service, session, later } = setup();
  for (let i = 0; i < 4; i++) assert.deepEqual(await service.signIn(EMAIL, 'sai'), { ok: false, until: undefined });
  const fifth = await service.signIn(EMAIL, 'sai');
  assert.ok(!fifth.ok && fifth.until);
  assert.equal((await service.signIn(EMAIL, CUSTOMER_PASSWORD)).ok, false);
  later(16);
  assert.equal((await service.signIn(EMAIL, CUSTOMER_PASSWORD)).ok, true);
  assert.equal(session.get(), EMAIL);
});

test('đăng ký: nhập đúng mã mới có tài khoản, lần sau vào bằng email và mật khẩu', async () => {
  const { service, accounts, session } = setup();
  assert.deepEqual(await service.startSignUp({ ...NEW, email: EMAIL }), { taken: true });
  await service.startSignUp(NEW);
  assert.equal(accounts.get().length, 1);
  assert.deepEqual(await service.finishSignUp(NEW.email, '111111'), { ok: false, reason: 'wrong', left: 2 });
  assert.deepEqual(await service.finishSignUp(NEW.email, CUSTOMER_CODE), { ok: true });
  assert.deepEqual([accounts.get().length, session.get()], [2, NEW.email]);
  assert.ok(!JSON.stringify(accounts.get()).includes(NEW.password), 'không lưu mật khẩu dạng chữ');
  assert.equal((await service.signIn(NEW.email, NEW.password)).ok, true);
  assert.equal((await service.signIn(NEW.email, `${NEW.password}x`)).ok, false);
});

test('quên mật khẩu: mã hết hạn sau 5 phút, sai 3 lần phải gửi lại, đổi xong mật khẩu cũ hết dùng', async () => {
  const { service, later } = setup();
  await service.requestCode(EMAIL);
  later(6);
  assert.deepEqual(await service.checkCode(EMAIL, CUSTOMER_CODE), { ok: false, reason: 'expired' });
  await service.requestCode(EMAIL);
  const tries = [];
  for (let i = 0; i < 3; i++) tries.push(await service.checkCode(EMAIL, '000000'));
  assert.deepEqual(tries.map((r) => (r.ok ? '' : r.reason)), ['wrong', 'wrong', 'expired']);
  assert.equal((await service.checkCode(EMAIL, CUSTOMER_CODE)).ok, false);
  await service.requestCode(EMAIL);
  assert.equal((await service.resetPassword(EMAIL, CUSTOMER_CODE, NEW.password)).ok, true);
  assert.equal((await service.signIn(EMAIL, CUSTOMER_PASSWORD)).ok, false);
  assert.equal((await service.signIn(EMAIL, NEW.password)).ok, true);
  // Email chưa đăng ký vẫn báo đã gửi, nhưng mã nào cũng sai.
  assert.ok((await service.requestCode('la@example.com')).expiresAt);
  assert.equal((await service.checkCode('la@example.com', CUSTOMER_CODE)).ok, false);
});

test('sổ địa chỉ luôn có đúng một địa chỉ mặc định', () => {
  const at = (id: string, isDefault = false): Address => ({ id, isDefault, name: id, phone: '0900000000', province: 'Hà Nội', ward: 'x', street: 'y' });
  const marks = (list: Address[]) => list.map((a) => `${a.id}${a.isDefault ? '*' : ''}`).join(' ');
  let list = saveAddress([], at('a'));
  assert.equal(marks(list), 'a*');
  list = saveAddress(list, at('b', true));
  assert.equal(marks(list), 'a b*');
  assert.equal(marks(saveAddress(list, at('b'))), 'a b*');
  assert.equal(marks(removeAddress(list, 'b')), 'a*');
  assert.equal(marks(removeAddress(list, 'a')), 'b*');
});

test('còn đơn đang xử lý hoặc phiếu đổi trả thì chưa xóa được tài khoản', async () => {
  const { orders, returns } = sampleShop(new Date());
  assert.equal(blocksDelete(orders, returns), 'Còn 3 đơn đang xử lý. Chờ đơn xong rồi mới xóa được.');
  const done = orders.filter((o) => o.status === 'completed');
  assert.match(blocksDelete(done, returns)!, /^Còn 3 phiếu đổi trả/);
  assert.equal(blocksDelete(done, returns.filter((t) => t.status === 'done')), null);
  const { service, accounts, session } = setup();
  await service.signIn(EMAIL, CUSTOMER_PASSWORD);
  await service.remove(EMAIL);
  assert.deepEqual([accounts.get().length, session.get()], [0, '']);
});

test('sau khi đăng nhập chỉ quay lại trang trong website', () => {
  assert.deepEqual(['/checkout', '//la.example', 'https://la.example', '/\\la.example', undefined].map(safeNext), ['/checkout', '/account', '/account', '/account', '/account']);
  const register = (change: object) => registerSchema.safeParse({ ...NEW, agree: true, ...change }).success;
  assert.deepEqual([register({}), register({ agree: false }), register({ password: 'ngan1' }), register({ email: 'x' })], [true, false, false, false]);
});
