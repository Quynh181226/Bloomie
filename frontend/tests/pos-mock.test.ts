import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ApiError } from '../src/lib/api.ts';
import { createMockPos } from '../src/mocks/pos.ts';
import { createMockCatalog } from '../src/mocks/products.ts';
import { createMockStock } from '../src/mocks/stock.ts';

const setup = () => {
  const catalog = createMockCatalog();
  const pos = createMockPos(catalog, createMockStock(catalog));
  return { pos, vy: pos.open('e3', 'ch1') };
};
const refusal = (code: string) => (e: unknown) => e instanceof ApiError && e.code === code;

async function shirts(pos: ReturnType<typeof setup>['vy'], quantity: number) {
  const { items } = await pos.counter();
  const shirt = items.find((i) => i.product === 'Áo sơ mi Linen')!;
  const draft = {
    requestId: crypto.randomUUID(), salesEmployeeId: 'e3', orderDiscount: 0, approvalId: null,
    lines: [{ variantId: shirt.id, quantity, unitPrice: shirt.price, lineDiscount: 0 }],
  };
  return { shirt, draft };
}

test('mock: đơn chờ giữ hàng, xóa thì nhả, tối đa 5 đơn một máy (BR-43)', async () => {
  const { vy } = setup();
  const { shirt, draft } = await shirts(vy, 1);
  const left = async () => (await vy.counter()).items.find((i) => i.id === shirt.id)!.available;
  const id = await vy.hold(draft, null);
  assert.equal(await left(), shirt.available - 1);
  assert.equal(await vy.hold(draft, null), id);
  await vy.hold({ ...draft, lines: [{ ...draft.lines[0], quantity: 3 }] }, id);
  assert.equal(await left(), shirt.available - 3);
  await vy.drop(id);
  assert.equal(await left(), shirt.available);
  await assert.rejects(vy.hold({ ...draft, lines: [{ ...draft.lines[0], quantity: shirt.available + 1 }] }, null), refusal('STOCK_NOT_ENOUGH'));
  for (let i = 0; i < 5; i++) await vy.hold({ ...draft, requestId: `r${i}` }, null);
  await assert.rejects(vy.hold({ ...draft, requestId: 'r5' }, null), refusal('TOO_MANY_HELD'));
  assert.equal((await vy.held()).length, 5);
});

test('mock: người khác không bán trên ca của Vy, nơi chưa mở ca thì không có ca (BR-07)', async () => {
  const { pos, vy } = setup();
  assert.equal((await vy.shift())!.cashierId, 'e3');
  const mai = pos.open('e7', 'ch1');
  await assert.rejects(mai.hold((await shirts(mai, 1)).draft, null), refusal('SHIFT_OF_ANOTHER'));
  assert.equal(await pos.open('e3', 'ch2').shift(), null);
});

test('mock: mã duyệt của Quản lý dùng một lần, không tự duyệt cho mình', async () => {
  const { vy } = setup();
  const { draft } = await shirts(vy, 1);
  assert.ok(await vy.approve('duyet:e2:1', draft));
  await assert.rejects(vy.approve('duyet:e2:1', draft), refusal('APPROVAL_INVALID'));
  await assert.rejects(vy.approve('duyet:e3:2', draft), refusal('SELF_APPROVAL'));
});

test('mock: người tư vấn phải đang trong ca (BR-11)', async () => {
  const { vy } = setup();
  const { draft } = await shirts(vy, 1);
  assert.ok((await vy.advisors()).some((p) => p.id === 'e4'));
  await assert.rejects(vy.hold({ ...draft, salesEmployeeId: 'e8' }, null), refusal('ADVISOR_NOT_ON_DUTY'));
});
