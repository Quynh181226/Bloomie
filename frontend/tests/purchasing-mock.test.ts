import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createMockCatalog } from '../src/mocks/products.ts';
import { createMockPurchasing } from '../src/mocks/purchasing.ts';
import { createMockStock } from '../src/mocks/stock.ts';

test('dữ liệu giả: nhận đủ đơn thì tồn tăng và đơn xong, nhận thiếu thì đặt lại được phần thiếu', async () => {
  const stock = createMockStock(createMockCatalog());
  const service = createMockPurchasing(stock);
  const { items } = await stock.load(true);
  const { orders, receipts } = await service.load([]);
  const known = new Set(items.map((i) => i.id));
  const used = [...orders.flatMap((o) => o.lines), ...receipts.flatMap((r) => r.lines)];
  for (const { itemId } of used) assert.ok(known.has(itemId), itemId);

  const waiting = orders.find((o) => o.status === 'sent')!;
  const onHand = async () =>
    (await stock.load(true)).balances
      .filter((b) => b.placeId === 'ch1' && b.itemId === waiting.lines[0].itemId)
      .reduce((sum, b) => sum + b.onHand, 0);
  const before = await onHand();
  const line = { itemId: waiting.lines[0].itemId, lotNo: 'L1126', expiry: '2028-11-30', delivered: 195, rejected: 3, reason: 'DAMAGED' as const, decision: null, cost: null };
  const input = { placeId: 'ch1', orderId: waiting.id, supplierId: null, noOrderReason: '', deliverer: 'Anh Khoa', lines: [line] };
  const id = await service.saveReceipt({ ...input, confirm: false });
  assert.equal(await onHand(), before);
  await service.saveReceipt({ ...input, confirm: true }, id);
  assert.equal(await onHand(), before + 192);

  const again = await service.reorder(waiting.id);
  const after = await service.load([]);
  assert.deepEqual([after.orders.find((o) => o.id === waiting.id)!.status, after.orders.find((o) => o.id === again)!.lines[0].ordered], ['received', 8]);
  await assert.rejects(service.reorder(waiting.id));
});
