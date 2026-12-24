import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSettingsService } from '../src/features/settings/api-service.ts';
import { ApiError, createApi } from '../src/lib/api.ts';
import { fakeGateway, memoryVault } from './server.ts';

const VALUES = {
  discountPct: 10,
  floatGap: 50_000,
  takePhoto: true,
  storeRefund: 0,
  storeExchange: 7,
  webRefund: 7,
  webExchange: 14,
  dropCodeBelowLevel: true,
  chargeKeptGift: true,
  refundCheaperSwap: true,
  chargeFirstDelivery: false,
};
const HOLIDAY = { id: 'h1', name: 'Quốc khánh', from: '2027-09-01', to: '2027-09-02', rate: 300 };
const ANSWERS: Record<string, [number, object?]> = {
  'POST auth/refresh': [200, { accessToken: 'a', refreshToken: 'r' }],
  'GET settings': [200, { values: VALUES, shopName: 'Bloomie', addresses: { b1: 'Số 12' }, holidays: [HOLIDAY] }],
  'GET terminals': [200, [{ id: 'm1', name: 'Quầy 01', branchId: 'b1', registeredAt: '2026-12-23T18:30:00Z' }]],
  'GET role-assignments': [
    200,
    [
      { userId: 'u1', name: 'Lê Thị Hà', roles: [{ role: 'OWNER', branchId: 'b2' }] },
      {
        userId: 'u2',
        name: 'Ngô Thanh Tùng',
        roles: [
          { role: 'MANAGER', branchId: 'b1' },
          { role: 'STAFF', branchId: 'b1' },
          { role: 'STAFF', branchId: 'b2' },
        ],
      },
    ],
  ],
};

async function connect(t: Parameters<typeof fakeGateway>[0]) {
  const gateway = await fakeGateway(t, ({ route }) => ANSWERS[route] ?? [204]);
  const service = createSettingsService(createApi(gateway.url, memoryVault('r0')));
  return { gateway, service, sent: () => gateway.seen.filter((s) => !s.route.startsWith('GET') && s.body !== null && !s.route.startsWith('POST auth')) };
}

test('gộp ba lần hỏi server thành dữ liệu của bốn tab', async (t) => {
  const { service } = await connect(t);
  const data = await service.load();
  assert.equal(data.general.discountPct, 10);
  assert.equal(data.general.shopName, 'Bloomie');
  assert.deepEqual(data.general.addresses, { b1: 'Số 12' });
  assert.ok(!('storeRefund' in data.general));
  assert.deepEqual(data.returns, {
    storeRefund: '0',
    storeExchange: '7',
    webRefund: '7',
    webExchange: '14',
    dropCodeBelowLevel: true,
    chargeKeptGift: true,
    refundCheaperSwap: true,
    chargeFirstDelivery: false,
  });
  assert.deepEqual(data.holidays, [HOLIDAY]);
  // 18:30 giờ quốc tế đã là hôm sau ở Việt Nam.
  assert.deepEqual(data.terminals, [{ id: 'm1', name: 'Quầy 01', placeId: 'b1', registeredOn: '2026-12-24' }]);
  assert.deepEqual(data.people, [
    { id: 'u1', name: 'Lê Thị Hà', owner: true, at: {} },
    { id: 'u2', name: 'Ngô Thanh Tùng', owner: false, at: { b1: 'manager', b2: 'staff' } },
  ]);
});

test('lưu ngưỡng, tên, địa chỉ và đổi trả: chỉ gửi mục đã đổi', async (t) => {
  const { service, sent } = await connect(t);
  await service.saveGeneral({ discountPct: 8, shopName: 'Bloomie 2', addresses: { b1: 'Số 34' } });
  await service.saveReturns({ storeExchange: '14', chargeKeptGift: false });
  assert.deepEqual(sent().map((s) => [s.route, s.body]), [
    ['PATCH settings', { values: { discountPct: 8 }, shopName: 'Bloomie 2', addresses: { b1: 'Số 34' } }],
    ['PATCH settings', { values: { storeExchange: 14, chargeKeptGift: false } }],
  ]);
});

test('ngày lễ: thêm mới thì POST, sửa thì PUT đúng dòng', async (t) => {
  const { service, sent } = await connect(t);
  const { id, ...holiday } = HOLIDAY;
  await service.saveHoliday(holiday);
  await service.saveHoliday(holiday, id);
  assert.deepEqual(sent().map((s) => s.route), ['POST settings/holidays', 'PUT settings/holidays/h1']);
});

test('vai trò: Chủ giữ nơi cũ, người khác gửi vai trò từng nơi', async (t) => {
  const { service, sent } = await connect(t);
  await service.load();
  await service.saveRoles('u1', { owner: true, at: { b1: 'manager' } });
  await service.saveRoles('u2', { owner: true, at: {} });
  await service.saveRoles('u2', { owner: false, at: { b2: 'staff' } });
  assert.deepEqual(sent().map((s) => [s.route, s.body]), [
    [
      'PUT users/u1/roles',
      {
        roles: [
          { role: 'OWNER', branchId: 'b2' },
          { role: 'MANAGER', branchId: 'b1' },
        ],
      },
    ],
    ['PUT users/u2/roles', { roles: [{ role: 'OWNER', branchId: 'b1' }] }],
    ['PUT users/u2/roles', { roles: [{ role: 'STAFF', branchId: 'b2' }] }],
  ]);
});

test('server từ chối thì lỗi giữ câu của server để hiện', async (t) => {
  const gateway = await fakeGateway(t, ({ route }) =>
    route === 'PATCH settings'
      ? [422, { code: 'SETTING_INVALID', detail: 'Nhập tên cửa hàng.' }]
      : [200, { accessToken: 'a', refreshToken: 'r' }],
  );
  const service = createSettingsService(createApi(gateway.url, memoryVault('r0')));
  await assert.rejects(
    service.saveGeneral({ shopName: '' }),
    (e) => e instanceof ApiError && e.message === 'Nhập tên cửa hàng.',
  );
});
