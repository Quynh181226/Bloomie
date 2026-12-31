import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createKioskService } from '../src/features/kiosk/api-service.ts';
import { ApiError, createApi } from '../src/lib/api.ts';
import { fakeGateway, memoryVault } from './server.ts';

const SAVED = JSON.stringify({ token: 'may', terminal: { name: 'Quầy 01', place: { id: 'b1', name: 'Cửa hàng 1' } } });
const DRAFT = { requestId: 'r1', lines: [{ variantId: 'v1', quantity: 1, unitPrice: 349_000, lineDiscount: 0 }], orderDiscount: 0, salesEmployeeId: 'e3', approvalId: null };

test('màn bán gọi commerce bằng phiên PIN của người bán, kèm token của máy', async (t) => {
  const gateway = await fakeGateway(t, ({ route }) => {
    if (route.endsWith('cash-shifts/current')) return [404, { code: 'SHIFT_NOT_OPEN' }];
    if (route.endsWith('pos/catalog')) {
      return [200, { discountPct: 10, popular: ['p1'], items: [{ id: 'v1', industry: 'COSMETIC', size: null, color: null, volume: '50 ml', lots: [] }] }];
    }
    if (route.endsWith('pos/advisors')) return [200, { people: [{ id: 'e3', name: 'Phạm Thảo Vy' }] }];
    if (route === 'GET /api/commerce/v1/pos/held-orders') return [200, { orders: [] }];
    if (route === 'POST kiosk/pin-sessions/renew') return [200, { kioskSessionToken: 'pin2' }];
    if (route.startsWith('DELETE')) return [204];
    return [201, { id: 'moi' }];
  });
  const pos = createKioskService(createApi(gateway.url, memoryVault()), memoryVault(SAVED)).sell('pin1');
  assert.equal(await pos.shift(), null);
  assert.deepEqual((await pos.counter()).items[0], { id: 'v1', industry: 'cosmetic', volume: '50 ml', lots: [] });
  assert.equal((await pos.advisors())[0].name, 'Phạm Thảo Vy');
  assert.deepEqual(await pos.held(), []);
  assert.equal(await pos.hold(DRAFT, null), 'moi');
  await pos.renew();
  await pos.hold(DRAFT, 'dc1');
  await pos.drop('dc1');
  assert.equal(await pos.approve('ma-duyet', DRAFT), 'moi');
  assert.deepEqual(gateway.seen.map((s) => s.route), [
    'GET /api/commerce/v1/cash-shifts/current',
    'GET /api/commerce/v1/pos/catalog',
    'GET /api/commerce/v1/pos/advisors',
    'GET /api/commerce/v1/pos/held-orders',
    'POST /api/commerce/v1/pos/held-orders',
    'POST kiosk/pin-sessions/renew',
    'PUT /api/commerce/v1/pos/held-orders/dc1',
    'DELETE /api/commerce/v1/pos/held-orders/dc1',
    'POST /api/commerce/v1/pos/discount-approvals',
  ]);
  assert.ok(gateway.seen.every((s) => s.headers['x-device-token'] === 'may'));
  assert.equal(gateway.seen[4].headers.authorization, 'Bearer pin1');
  assert.equal(gateway.seen[6].headers.authorization, 'Bearer pin2');
  assert.deepEqual(gateway.seen[4].body, DRAFT);
  assert.deepEqual(gateway.seen[8].body, { approvalToken: 'ma-duyet', lines: DRAFT.lines, orderDiscount: 0 });
});

test('PIN Quản lý để duyệt trả về mã duyệt, không phải phiên bán hàng', async (t) => {
  const gateway = await fakeGateway(t, () => [200, { employeeId: 'e2', employeeCode: 'NV002', name: 'Ngô Thanh Tùng', role: null, kioskSessionToken: null, approvalToken: 'duyet' }]);
  const entered = await createKioskService(createApi(gateway.url, memoryVault()), memoryVault(SAVED)).enterPin('112358', 'MANAGER_APPROVAL');
  assert.ok(entered.ok);
  assert.equal(entered.session, 'duyet');
  assert.equal(gateway.seen[0].body!.purpose, 'MANAGER_APPROVAL');
});

test('server hỏng thì không coi là chưa mở ca', async (t) => {
  const gateway = await fakeGateway(t, () => [503, { code: 'SERVICE_UNAVAILABLE' }]);
  const pos = createKioskService(createApi(gateway.url, memoryVault()), memoryVault(SAVED)).sell('pin1');
  await assert.rejects(pos.shift(), (e) => e instanceof ApiError && e.status === 503);
});
