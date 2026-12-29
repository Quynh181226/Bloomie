import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createAuthService } from '../src/features/auth/api-service.ts';
import { createKioskService } from '../src/features/kiosk/api-service.ts';
import { createApi } from '../src/lib/api.ts';
import { fakeGateway, memoryVault, type Seen } from './server.ts';

const STORE = { id: 'b1', name: 'Cửa hàng 1', kind: 'STORE' };
const DEPOT = { id: 'b9', name: 'Kho tổng', kind: 'WAREHOUSE' };
const ME = {
  id: 'u1',
  name: 'Phạm Thảo Vy',
  phone: '0900000003',
  roles: [
    { role: 'STAFF', branchId: 'b9' },
    { role: 'STAFF', branchId: 'b1' },
    { role: 'MANAGER', branchId: 'b1' },
  ],
  places: [STORE, DEPOT],
  mustSetPassword: false,
};
const PAIR = { accessToken: 'a1', refreshToken: 'r1' };

type Routes = Record<string, [number, object?] | ((seen: Seen) => [number, object?])>;

async function auth(t: Parameters<typeof fakeGateway>[0], routes: Routes, saved: string | null = null) {
  const gateway = await fakeGateway(t, (seen) => {
    const found = routes[seen.route] ?? [404, {}];
    return typeof found === 'function' ? found(seen) : found;
  });
  const vault = memoryVault(saved);
  return { gateway, vault, service: createAuthService(createApi(gateway.url, vault), 'ADMIN_WEB') };
}

test('đăng nhập đúng: gộp vai trò, giữ thứ tự nơi, lưu phiên', async (t) => {
  const { gateway, vault, service } = await auth(t, { 'POST auth/login': [200, PAIR], 'GET me': [200, ME] });
  assert.deepEqual(await service.signIn('0900000003', 'x'), {
    ok: true,
    user: {
      id: 'u1',
      name: 'Phạm Thảo Vy',
      roles: ['manager', 'staff'],
      places: [
        { id: 'b1', name: 'Cửa hàng 1', short: 'CH 1', kind: 'store' },
        { id: 'b9', name: 'Kho tổng', short: 'Kho', kind: 'warehouse' },
      ],
      mustSetUp: false,
    },
  });
  assert.deepEqual(gateway.seen[0].body, { login: '0900000003', password: 'x', client: 'ADMIN_WEB' });
  assert.equal(vault.get(), 'r1');
});

test('đăng nhập hỏng: còn mấy lần, khóa tới lúc nào, tài khoản đã ngừng', async (t) => {
  const answers: [number, object][] = [
    [401, { code: 'WRONG_CREDENTIALS', attemptsLeft: 4 }],
    [429, { code: 'ACCOUNT_LOCKED', lockedUntil: '2026-12-24T10:15:00Z' }],
    [403, { code: 'ACCOUNT_DISABLED' }],
  ];
  const { service } = await auth(t, { 'POST auth/login': () => answers.shift()! });
  assert.deepEqual(await service.signIn('a', 'x'), { ok: false, reason: 'wrong', attemptsLeft: 4 });
  assert.deepEqual(await service.signIn('a', 'x'), {
    ok: false,
    reason: 'locked',
    until: new Date('2026-12-24T10:15:00Z'),
  });
  assert.deepEqual(await service.signIn('a', 'x'), { ok: false, reason: 'disabled' });
});

test('server hỏng thì báo lỗi, không coi là sai mật khẩu', async (t) => {
  const { vault, service } = await auth(t, { 'POST auth/login': [200, PAIR], 'GET me': [500, {}] });
  await assert.rejects(service.signIn('a', 'x'));
  assert.equal(vault.get(), null);
});

test('mở lại trang: còn phiên thì vào thẳng, hết phiên thì về đăng nhập', async (t) => {
  const none = await auth(t, {});
  assert.equal(await none.service.restore(), null);
  assert.equal(none.gateway.seen.length, 0);

  const alive = await auth(t, { 'POST auth/refresh': [200, PAIR], 'GET me': [200, ME] }, 'r0');
  assert.equal((await alive.service.restore())?.name, 'Phạm Thảo Vy');

  const dead = await auth(t, { 'POST auth/refresh': [401, { code: 'SESSION_EXPIRED' }] }, 'r0');
  assert.equal(await dead.service.restore(), null);
  assert.equal(dead.vault.get(), null);
});

test('còn mật khẩu tạm: báo phải đặt mật khẩu, tải lại trang thì đăng nhập lại từ đầu', async (t) => {
  const routes: Routes = {
    'POST auth/login': [200, PAIR],
    'POST auth/refresh': [200, PAIR],
    'GET me': [200, { ...ME, roles: [], places: [], mustSetPassword: true }],
  };
  const { service } = await auth(t, routes);
  const result = await service.signIn('a', 'x');
  assert.ok(result.ok && result.user.mustSetUp);

  const reloaded = await auth(t, routes, 'r0');
  assert.equal(await reloaded.service.restore(), null);
  assert.equal(reloaded.vault.get(), null);
});

test('quên mật khẩu: giờ hết hạn theo server, mã hỏng thì cho nhập lại, đúng thì vào luôn', async (t) => {
  let code: [number, object] = [422, { code: 'CODE_INVALID' }];
  const { service, vault } = await auth(t, {
    'POST auth/password/forgot': [202, { expiresIn: 300, resendAfter: 60 }],
    'POST auth/password/reset': () => code,
    'GET me': [200, ME],
  });
  const left = (await service.requestCode('a@b.vn')).expiresAt.getTime() - Date.now();
  assert.ok(left > 295_000 && left <= 300_000);
  assert.deepEqual(await service.resetPassword('a@b.vn', '000000', 'matkhau1'), { ok: false, reason: 'wrong-code' });
  code = [200, PAIR];
  assert.ok((await service.resetPassword('a@b.vn', '123456', 'matkhau1')).ok);
  assert.equal(vault.get(), 'r1');
});

test('đổi mật khẩu xong thì dùng phiên mới', async (t) => {
  const { service, vault, gateway } = await auth(
    t,
    {
      'POST auth/refresh': [200, PAIR],
      'PUT me/password': [200, { accessToken: 'a2', refreshToken: 'r2' }],
      'GET me': [200, ME],
    },
    'r0',
  );
  assert.equal((await service.changePassword('cu', 'matkhau1')).id, 'u1');
  assert.equal(vault.get(), 'r2');
  assert.equal(gateway.seen.at(-1)!.headers.authorization, 'Bearer a2');
});

const place = { id: 'b1', name: 'Cửa hàng 1', short: 'CH 1', kind: 'store' as const };

test('đăng ký máy: lưu token ở máy, mở lại vẫn là máy quầy, Chủ thu hồi thì thôi', async (t) => {
  let revoked = false;
  const gateway = await fakeGateway(t, ({ route, headers }) => {
    if (route === 'POST terminals') return [201, { terminalId: 't1', deviceToken: 'may-1' }];
    if (revoked || headers['x-device-token'] !== 'may-1') return [401, { code: 'TERMINAL_NOT_REGISTERED' }];
    return [200, { name: 'Quầy 02', branchId: 'b1', branchName: 'Cửa hàng 1', branchKind: 'STORE' }];
  });
  const vault = memoryVault();
  const api = createApi(gateway.url, memoryVault());
  api.open(PAIR);
  const kiosk = createKioskService(api, vault);
  let changes = 0;
  kiosk.terminal.subscribe(() => changes++);
  assert.equal(kiosk.terminal.get(), null);
  assert.deepEqual(await kiosk.register(place, 'Quầy 01'), { ok: true });
  assert.deepEqual(kiosk.terminal.get(), { name: 'Quầy 01', place });
  assert.deepEqual(gateway.seen[0].body, { branchId: 'b1', name: 'Quầy 01' });

  const again = createKioskService(api, vault);
  assert.deepEqual(again.terminal.get(), { name: 'Quầy 01', place });
  await again.check();
  assert.equal(again.terminal.get()?.name, 'Quầy 02');

  revoked = true;
  await kiosk.check();
  assert.equal(kiosk.terminal.get(), null);
  assert.equal(vault.get(), null);
  assert.equal(changes, 2);
});

test('không được phụ trách nơi đó thì không đăng ký được', async (t) => {
  const gateway = await fakeGateway(t, () => [403, { code: 'FORBIDDEN', detail: 'Bạn không có quyền làm việc này.' }]);
  const api = createApi(gateway.url, memoryVault());
  api.open(PAIR);
  const kiosk = createKioskService(api, memoryVault());
  assert.deepEqual(await kiosk.register(place, 'Quầy 01'), { ok: false, message: 'Bạn không có quyền làm việc này.' });
  assert.equal(kiosk.terminal.get(), null);
});

test('nhập PIN: đúng thì biết là ai, sai thì nhập lại, mất mạng thì máy vẫn là máy quầy', async (t) => {
  let answer: [number, object] = [
    200,
    { employeeId: 'e3', employeeCode: 'NV003', name: 'Phạm Thảo Vy', role: 'STAFF', kioskSessionToken: 'phien' },
  ];
  const gateway = await fakeGateway(t, () => answer);
  const vault = memoryVault(JSON.stringify({ token: 'may-1', terminal: { name: 'Quầy 01', place } }));
  const kiosk = createKioskService(createApi(gateway.url, memoryVault()), vault);

  assert.deepEqual(await kiosk.enterPin('246813', 'SELL'), {
    ok: true,
    person: { id: 'e3', code: 'NV003', name: 'Phạm Thảo Vy', role: 'staff' },
    session: 'phien',
  });
  assert.equal(gateway.seen[0].headers['x-device-token'], 'may-1');
  assert.deepEqual(gateway.seen[0].body, { pin: '246813', purpose: 'SELL' });

  answer = [401, { code: 'PIN_WRONG', detail: 'Mã chưa đúng, bạn nhập lại nhé.' }];
  assert.deepEqual(await kiosk.enterPin('000000', 'SELL'), { ok: false, message: 'Mã chưa đúng, bạn nhập lại nhé.' });
  answer = [503, {}];
  await assert.rejects(kiosk.enterPin('246813', 'SELL'));
  gateway.stop();
  await assert.rejects(kiosk.enterPin('246813', 'SELL'));
  await kiosk.check();
  assert.equal(kiosk.terminal.get()?.name, 'Quầy 01');

  vault.set('hỏng');
  assert.equal(createKioskService(createApi(gateway.url, memoryVault()), vault).terminal.get(), null);
});
