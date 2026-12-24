import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ApiError, createApi } from '../src/lib/api.ts';
import { fakeGateway, memoryVault } from './server.ts';

const ME = 'identity/v1/me';
const expired = [401, { code: 'UNAUTHENTICATED' }] as [number, object];

/** Chỉ nhận token "moi"; mã làm mới "r1" đổi được một lần. */
const rotating = () => {
  let used = false;
  return ({ route, body, headers }: { route: string; body: unknown; headers: { authorization?: string } }) => {
    if (route === 'POST auth/refresh') {
      if (used || (body as { refreshToken: string }).refreshToken !== 'r1') return [401, { code: 'SESSION_EXPIRED' }];
      used = true;
      return [200, { accessToken: 'moi', refreshToken: 'r2' }];
    }
    return headers.authorization === 'Bearer moi' ? [200, { name: 'Vy' }] : expired;
  };
};

test('access token hết hạn: nhiều lần gọi cùng lúc chỉ làm mới một lần rồi gọi lại', async (t) => {
  const reply = rotating();
  const gateway = await fakeGateway(t, (seen) => reply(seen) as [number, object]);
  const vault = memoryVault();
  const api = createApi(gateway.url, vault);
  api.open({ accessToken: 'cu', refreshToken: 'r1' });
  const all = await Promise.all([api.call('GET', ME), api.call('GET', ME), api.call('GET', ME)]);
  assert.deepEqual(all, [{ name: 'Vy' }, { name: 'Vy' }, { name: 'Vy' }]);
  assert.equal(gateway.count('POST auth/refresh'), 1);
  assert.equal(vault.get(), 'r2');
});

test('server từ chối làm mới thì xóa phiên và báo cho app', async (t) => {
  const gateway = await fakeGateway(t, () => expired);
  const vault = memoryVault('r1');
  const api = createApi(gateway.url, vault);
  let told = 0;
  api.onExpired(() => told++);
  await assert.rejects(api.call('GET', ME), ApiError);
  assert.equal(vault.get(), null);
  assert.equal(told, 1);
});

test('mất mạng hoặc server lỗi lúc làm mới thì giữ phiên để thử lại', async (t) => {
  const gateway = await fakeGateway(t, () => [503, { code: 'IDENTITY_UNAVAILABLE' }]);
  const vault = memoryVault('r1');
  const api = createApi(gateway.url, vault);
  api.onExpired(() => assert.fail('không được báo hết phiên'));
  await assert.rejects(api.call('GET', ME));
  gateway.stop();
  await assert.rejects(api.call('GET', ME));
  assert.equal(vault.get(), 'r1');
});

test('lỗi 401 vì sai mật khẩu không làm mới phiên', async (t) => {
  const gateway = await fakeGateway(t, () => [401, { code: 'WRONG_CREDENTIALS', detail: 'Sai rồi', attemptsLeft: 3 }]);
  const api = createApi(gateway.url, memoryVault());
  api.open({ accessToken: 'moi', refreshToken: 'r1' });
  await assert.rejects(api.call('PUT', 'identity/v1/me/password', { body: {} }), (e: ApiError) => {
    assert.deepEqual([e.status, e.code, e.message, e.body.attemptsLeft], [401, 'WRONG_CREDENTIALS', 'Sai rồi', 3]);
    return true;
  });
  assert.equal(gateway.count('POST auth/refresh'), 0);
});

test('đăng xuất giữa lúc đang làm mới thì phiên không sống lại, lần gọi cũ không dùng phiên của người sau', async (t) => {
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  const gateway = await fakeGateway(t, async ({ route }) => {
    if (route === 'POST auth/refresh') {
      await held;
      return [200, { accessToken: 'moi', refreshToken: 'r2' }];
    }
    return route === 'POST auth/logout' ? [204] : expired;
  });
  const vault = memoryVault();
  const api = createApi(gateway.url, vault);
  api.open({ accessToken: 'cu', refreshToken: 'r1' });
  const old = assert.rejects(api.call('GET', ME));
  while (!gateway.count('POST auth/refresh')) await new Promise((done) => setTimeout(done, 5));
  await api.close();
  api.open({ accessToken: 'nguoi-sau', refreshToken: 's1' });
  release();
  await old;
  assert.equal(vault.get(), 's1');
  assert.ok(gateway.seen.every((s) => s.headers.authorization !== 'Bearer nguoi-sau'));
});

test('đăng xuất: xóa phiên ở máy ngay, rồi báo server, mất mạng cũng không lỗi', async (t) => {
  const gateway = await fakeGateway(t, () => [204]);
  const vault = memoryVault('r1');
  const api = createApi(gateway.url, vault);
  const closing = api.close();
  assert.equal(vault.get(), null);
  await closing;
  assert.deepEqual(gateway.seen[0].body, { refreshToken: 'r1' });
  gateway.stop();
  vault.set('r2');
  await api.close();
  assert.equal(vault.get(), null);
});
