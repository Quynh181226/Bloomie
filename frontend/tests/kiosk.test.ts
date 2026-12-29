import assert from 'node:assert/strict';
import { test } from 'node:test';

import { watchIdle } from '../src/features/kiosk/idle.ts';
import { pressKey } from '../src/features/kiosk/pin.ts';
import { findByPin, STAFF } from '../src/mocks/kiosk.ts';

test('thao tác gia hạn phiên, tab đã quá hai phút không được gia hạn', () => {
  const target = new EventTarget();
  let now = 0;
  let exits = 0;
  const stop = watchIdle(target, () => exits++, () => now);
  try {
    now = 90_000;
    target.dispatchEvent(new Event('keydown'));
    now = 150_000;
    target.dispatchEvent(new Event('visibilitychange'));
    assert.equal(exits, 0);
    now = 210_000;
    target.dispatchEvent(new Event('pointerdown'));
    target.dispatchEvent(new Event('visibilitychange'));
    assert.equal(exits, 1);
  } finally {
    stop();
  }
});

test('bàn phím PIN: nhập tối đa 6 số, xóa một số và xóa hết', () => {
  const typed = [...'1234567'].reduce(pressKey, '');
  assert.equal(typed, '123456');
  assert.equal(pressKey(typed, 'back'), '12345');
  assert.equal(pressKey(typed, 'clear'), '');
  assert.equal(pressKey('', 'back'), '');
});

test('mã PIN không ai trùng ai, tìm đúng người và không lộ mã', () => {
  assert.equal(new Set(STAFF.map((p) => p.pin)).size, STAFF.length);
  for (const { pin, ...person } of STAFF) assert.deepEqual(findByPin(pin), person);
  assert.equal(findByPin('000000'), null);
});
