import assert from 'node:assert/strict';
import { test } from 'node:test';

import { authLayout, awningStripes } from '../src/features/auth/layout.ts';
import { canResend, CODE_MINUTES, createLockout } from '../src/features/auth/lockout.ts';
import { cleanAccount, forgotSchema, resetSchema, setUpSchema, signInSchema } from '../src/features/auth/validation.ts';
import { longDate, money, shortMoney } from '../src/lib/format.ts';

test('sai lần thứ 5 thì khóa 15 phút, hết giờ thì tính lại từ đầu', () => {
  let now = 0;
  const lock = createLockout(() => now);
  assert.deepEqual(
    [1, 2, 3, 4].map(() => lock.fail('a').attemptsLeft),
    [4, 3, 2, 1],
  );
  assert.equal(lock.lockedUntil('a'), null);
  assert.equal(lock.fail('a').until?.getTime(), 15 * 60_000);
  assert.equal(lock.lockedUntil('b'), null);
  now = 15 * 60_000 - 1;
  assert.ok(lock.lockedUntil('a'));
  now += 1;
  assert.equal(lock.lockedUntil('a'), null);
  assert.equal(lock.fail('a').attemptsLeft, 4);
});

test('đăng nhập đúng thì xóa số lần sai', () => {
  const lock = createLockout();
  lock.fail('a');
  lock.clear('a');
  assert.equal(lock.fail('a').attemptsLeft, 4);
});

test('nhận số điện thoại có dấu cách, +84 và email', () => {
  assert.equal(cleanAccount(' 0900 000.001 '), '0900000001');
  assert.equal(cleanAccount('+84900000001'), '0900000001');
  assert.equal(cleanAccount('Ha@Bloomie.Example'), 'ha@bloomie.example');
  assert.ok(signInSchema.safeParse({ account: '0900 000 001', password: 'x' }).success);
  assert.ok(!signInSchema.safeParse({ account: '09000', password: 'x' }).success);
  assert.ok(!signInSchema.safeParse({ account: '', password: '' }).success);
});

test('quên mật khẩu chỉ nhận email', () => {
  assert.equal(forgotSchema.parse({ email: ' Ha@Bloomie.Example ' }).email, 'ha@bloomie.example');
  assert.ok(!forgotSchema.safeParse({ email: '0900000001' }).success);
  assert.ok(!forgotSchema.safeParse({ email: '' }).success);
});

test('gửi lại mã được sau 60 giây, mã hết hạn sau 5 phút', () => {
  const expiresAt = new Date(CODE_MINUTES * 60_000);
  assert.equal(CODE_MINUTES, 5);
  assert.ok(!canResend(expiresAt, 59_000));
  assert.ok(canResend(expiresAt, 60_000));
});

test('mật khẩu mới: ít nhất 8 ký tự, có chữ và số, hai lần giống nhau', () => {
  const ok = { code: '123456', password: 'matkhau1', again: 'matkhau1' };
  assert.ok(resetSchema.safeParse(ok).success);
  for (const bad of [
    { ...ok, password: 'matkhau', again: 'matkhau' },
    { ...ok, password: '12345678', again: '12345678' },
    { ...ok, again: 'khac1234' },
    { ...ok, code: '12345' },
  ])
    assert.ok(!resetSchema.safeParse(bad).success);
});

test('lần đầu đăng nhập chỉ đặt mật khẩu, mã PIN do máy cấp (D-078)', () => {
  assert.deepEqual(setUpSchema.parse({ password: 'matkhau1', again: 'matkhau1' }), {
    password: 'matkhau1',
    again: 'matkhau1',
  });
  assert.ok(!setUpSchema.safeParse({ password: 'matkhau1', again: 'khac1234' }).success);
  assert.ok(!setUpSchema.safeParse({ password: 'a1'.repeat(65), again: 'a1'.repeat(65) }).success);
});

test('mái hiên luôn có số sọc lẻ và phủ hết bề ngang', () => {
  for (let w = 320; w <= 2560; w += 37) {
    const s = awningStripes(w, 100);
    assert.equal(s.length % 2, 1);
    assert.ok(s.at(-1)!.x + s.at(-1)!.width >= w - 0.1);
  }
});

test('màn dọc: cánh hoa không chạm vào ô nhập', () => {
  for (const [w, h] of [
    [360, 640],
    [360, 800],
    [390, 844],
    [768, 1024],
    [820, 1180],
  ])
    for (const form of [0, 340, 520]) {
      const l = authLayout(w, h, 0, form);
      assert.ok(l.wing.height >= 0);
      if (l.wing.height > 0) assert.ok(l.wing.top + l.wing.height <= h - l.reserved);
    }
});

test('viết tiền và ngày kiểu Việt Nam', () => {
  assert.equal(money(1250000), '1.250.000đ');
  assert.equal(money(-50000), '-50.000đ');
  assert.equal(money(0), '0đ');
  assert.equal(shortMoney(1650000), '1,65 tr');
  assert.equal(shortMoney(490000), '490k');
  assert.equal(longDate(new Date(2026, 11, 22)), 'Thứ Ba, 22/12/2026');
});
