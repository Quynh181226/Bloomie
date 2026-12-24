import assert from 'node:assert/strict';
import { test } from 'node:test';

import { watchIdle } from '../src/features/kiosk/idle.ts';
import { pressKey } from '../src/features/kiosk/pin.ts';
import { shiftNote } from '../src/features/kiosk/shift.ts';
import { findByPin, SHIFTS, STAFF } from '../src/mocks/kiosk.ts';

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

test('dòng ca dưới màn chờ theo giờ hiện tại', () => {
  const at = (h: number, m: number) => shiftNote(SHIFTS, new Date(2026, 11, 25, h, m));
  assert.equal(at(6, 45), 'Đang trong ca sáng 06:45 – 14:45');
  assert.equal(at(14, 44), 'Đang trong ca sáng 06:45 – 14:45');
  assert.equal(at(14, 45), 'Đang trong ca chiều 14:45 – 22:45');
  assert.equal(at(22, 45), 'Hiện không có ca. Ca sáng bắt đầu lúc 06:45');
  assert.equal(at(6, 42), 'Hiện không có ca. Ca sáng bắt đầu lúc 06:45');
});

test('mã PIN không ai trùng ai, tìm đúng người và không lộ mã', () => {
  assert.equal(new Set(STAFF.map((p) => p.pin)).size, STAFF.length);
  for (const { pin, ...person } of STAFF) assert.deepEqual(findByPin(pin), person);
  assert.equal(findByPin('000000'), null);
});
