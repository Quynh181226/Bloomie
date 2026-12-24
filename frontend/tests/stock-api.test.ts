import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';

import { createStockService } from '../src/features/stock/api-service.ts';
import { createApi, reasonOf } from '../src/lib/api.ts';
import { fakeGateway, memoryVault, type Seen } from './server.ts';

async function connect(t: TestContext, answer: (seen: Seen) => [number, object?]) {
  const gateway = await fakeGateway(t, answer);
  const api = createApi(gateway.url, memoryVault());
  api.open({ accessToken: 'a', refreshToken: 'r' });
  return { service: createStockService(api), seen: gateway.seen };
}

const STOCK = {
  variants: [
    { id: 'v1', sku: 'KCN', barcode: '893', product: 'Kem', size: null, color: null, volume: '50 ml', industry: 'COSMETIC', minStock: 5, hidden: false },
  ],
  balances: [{ branchId: 'n1', variantId: 'v1', lotNo: 'L1', expiry: '2027-02-08', onHand: 9, reserved: 1, tester: 0 }],
};
const answer = (days: number) => (seen: Seen): [number, object?] =>
  seen.route.endsWith('/stock') ? [200, STOCK] : [200, { values: { nearExpiryDays: days } }];

test('đọc tồn và ngưỡng cận hạn Chủ đã đặt', async (t) => {
  const { service } = await connect(t, answer(90));
  assert.deepEqual(await service.load(true), {
    items: [{ id: 'v1', sku: 'KCN', barcode: '893', product: 'Kem', volume: '50 ml', industry: 'cosmetic', minStock: 5, hidden: false }],
    balances: [{ placeId: 'n1', itemId: 'v1', lotNo: 'L1', expiry: '2027-02-08', onHand: 9, reserved: 1, tester: 0 }],
    nearDays: 90,
  });
});

test('nhân viên không được đọc Cài đặt nên dùng mức 60 ngày, không gọi thử', async (t) => {
  const { service, seen } = await connect(t, answer(90));
  assert.equal((await service.load(false)).nearDays, 60);
  assert.deepEqual(seen.map((s) => s.route), ['GET /api/commerce/v1/stock']);
});

test('gửi tồn đầu kỳ, server từ chối thì báo đúng lý do', async (t) => {
  const { service, seen } = await connect(t, () => [409, { code: 'ALREADY_STOCKED', detail: 'Kem đã có tồn ở nơi này rồi.' }]);
  const lines = [{ itemId: 'v1', lotNo: 'L1', expiry: '2027-02-08', quantity: 10, unitCost: 150_000 }];
  await assert.rejects(service.open({ placeId: 'n1', startDate: '2026-12-25', lines }), (e) => reasonOf(e) === 'Kem đã có tồn ở nơi này rồi.');
  assert.deepEqual(seen[0].body, {
    branchId: 'n1',
    startDate: '2026-12-25',
    lines: [{ variantId: 'v1', lotNo: 'L1', expiry: '2027-02-08', quantity: 10, unitCost: 150_000 }],
  });
});
