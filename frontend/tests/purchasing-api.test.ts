import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';

import { createPurchasingService } from '../src/features/purchasing/api-service.ts';
import { createApi, reasonOf } from '../src/lib/api.ts';
import { fakeGateway, memoryVault, type Seen } from './server.ts';

async function connect(t: TestContext, answer: (seen: Seen) => [number, object?]) {
  const gateway = await fakeGateway(t, answer);
  const api = createApi(gateway.url, memoryVault());
  api.open({ accessToken: 'a', refreshToken: 'r' });
  return { service: createPurchasingService(api), seen: gateway.seen };
}

const DATA = {
  suppliers: [{ id: 's1', name: 'Mộc Skin', contact: null, phone: '0908', industry: 'COSMETIC', address: null, active: true }],
  orders: [
    {
      id: 'o1', code: 'PO-0060', branchId: 'n1', supplierId: 's1', status: 'RECEIVED', orderedOn: '2026-12-18', expectedOn: null, note: null,
      cancelReason: null, reorderOf: null, lines: [{ variantId: 'v1', ordered: 200, received: 192, unitPrice: null }],
    },
  ],
  receipts: [
    {
      id: 'r1', code: 'PN-0042', branchId: 'n1', orderId: 'o1', supplierId: 's1', status: 'CONFIRMED', noOrderReason: null, receivedBy: 'u3',
      deliverer: 'Anh Khoa', receivedAt: '2026-12-22T03:00:00Z',
      lines: [{ id: 'l1', variantId: 'v1', lotNo: 'L1126', expiry: '2028-11-30', delivered: 195, rejected: 3, rejectReason: 'DAMAGED', decision: null, unitCost: null, priceDiffers: null }],
    },
  ],
};

test('đọc đơn, phiếu và ghép tên người nhận', async (t) => {
  const { service, seen } = await connect(t, (s) =>
    s.route.endsWith('/purchasing') ? [200, DATA] : [200, [{ userId: 'u3', name: 'Phạm Thảo Vy' }]],
  );
  const data = await service.load(['n1']);
  assert.deepEqual(data.suppliers[0], { id: 's1', name: 'Mộc Skin', contact: '', phone: '0908', industry: 'cosmetic', address: '', active: true });
  assert.deepEqual(data.orders[0], {
    id: 'o1', code: 'PO-0060', placeId: 'n1', supplierId: 's1', status: 'received', orderedOn: '2026-12-18', expectedOn: null, note: '',
    cancelReason: '', reorderOf: null, lines: [{ itemId: 'v1', ordered: 200, received: 192, price: null }],
  });
  assert.deepEqual(data.receipts[0], {
    id: 'r1', code: 'PN-0042', placeId: 'n1', orderId: 'o1', supplierId: 's1', status: 'confirmed', noOrderReason: '', receiver: 'Phạm Thảo Vy',
    deliverer: 'Anh Khoa', day: '2026-12-22',
    lines: [{ id: 'l1', itemId: 'v1', lotNo: 'L1126', expiry: '2028-11-30', delivered: 195, rejected: 3, reason: 'DAMAGED', decision: null, cost: null, priceDiffers: null }],
  });
  assert.deepEqual(seen.map((s) => s.route).sort(), ['GET /api/commerce/v1/purchasing', 'GET branches/n1/people']);
});

test('không lấy được tên người nhận thì vẫn xem được đơn và phiếu', async (t) => {
  const { service } = await connect(t, (s) => (s.route.endsWith('/purchasing') ? [200, DATA] : [503, {}]));
  assert.equal((await service.load(['n1'])).receipts[0].receiver, '');
});

test('gửi phiếu nhận, không có giá thì không gửi ô giá', async (t) => {
  const { service, seen } = await connect(t, (s) => (s.route.startsWith('POST') ? [201, { id: 'r9', code: 'PN-0043' }] : [204]));
  const line = { itemId: 'v1', lotNo: null, expiry: null, delivered: 12, rejected: 0, reason: null, decision: null, cost: null };
  const input = { placeId: 'n1', orderId: 'o1', supplierId: null, noOrderReason: '', deliverer: 'Anh Khoa', confirm: true, lines: [line] };
  assert.equal(await service.saveReceipt(input), 'r9');
  assert.deepEqual(seen[0].body, {
    branchId: 'n1', orderId: 'o1', supplierId: null, noOrderReason: '', deliverer: 'Anh Khoa', confirm: true,
    lines: [{ variantId: 'v1', lotNo: null, expiry: null, delivered: 12, rejected: 0, rejectReason: null, decision: null, unitCost: null }],
  });
  assert.equal(await service.saveReceipt({ ...input, lines: [{ ...line, decision: 'accept' }] }, 'r9'), 'r9');
  assert.equal(seen[1].route, 'PUT /api/commerce/v1/goods-receipts/r9');
  assert.equal((seen[1].body!.lines as { decision: string }[])[0].decision, 'ACCEPT');
});

test('lưu đơn đặt và nhà cung cấp, server từ chối thì báo đúng lý do', async (t) => {
  const { service, seen } = await connect(t, (s) =>
    s.route.includes('suppliers') ? [409, { code: 'NAME_TAKEN', detail: 'Đã có “Mộc Skin”.' }] : [201, { id: 'o2', code: 'PO-0061' }],
  );
  const order = { placeId: 'n1', supplierId: 's1', orderedOn: '2026-12-20', expectedOn: null, note: '', sent: true, lines: [{ itemId: 'v1', quantity: 12, price: 210_000 }] };
  assert.equal(await service.saveOrder(order), 'o2');
  assert.deepEqual(seen[0].body, {
    branchId: 'n1', supplierId: 's1', orderedOn: '2026-12-20', expectedOn: null, note: '', sent: true,
    lines: [{ variantId: 'v1', quantity: 12, unitPrice: 210_000 }],
  });
  const supplier = { name: 'Mộc Skin', contact: '', phone: '', industry: 'cosmetic' as const, address: '' };
  await assert.rejects(service.saveSupplier(supplier), (e) => reasonOf(e) === 'Đã có “Mộc Skin”.');
  assert.equal(seen[1].body!.industry, 'COSMETIC');
});
