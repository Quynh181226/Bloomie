import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createKioskService } from '../src/features/kiosk/api-service.ts';
import { createTasksService } from '../src/features/tasks/api-service.ts';
import { createApi } from '../src/lib/api.ts';
import { fakeGateway, memoryVault } from './server.ts';

const PERSON = { id: 'e3', userId: 'u3', name: 'Phạm Thảo Vy', employmentType: 'PART_TIME', working: true };

test('đổi việc của server sang dạng app dùng và gọi đúng đường dẫn', async (t) => {
  const gateway = await fakeGateway(t, ({ route }) => {
    if (route === 'POST auth/refresh') return [200, { accessToken: 'a', refreshToken: 'r' }];
    if (route.includes('task-board')) return [200, { published: true, publishedAt: null, people: [PERSON], shifts: [], tasks: [], leftover: [] }];
    if (route.endsWith('/photo')) return [200, { photo: 'data:x' }];
    if (route.includes('task-templates?')) return [200, { templates: [{ id: 'm1', content: 'Lau kệ', part: 'END', photoRequired: false }] }];
    return [204];
  });
  const service = createTasksService(createApi(gateway.url, memoryVault('r')));
  const board = await service.board('b1', '2026-12-21');
  assert.deepEqual(board.people, [{ id: 'e3', userId: 'u3', name: 'Phạm Thảo Vy', employment: 'part', working: true }]);
  assert.equal(await service.photo('t1'), 'data:x');
  assert.equal((await service.templates('b1'))[0].part, 'END');
  await service.finish('t1');
  await service.saveTemplate('b1', { content: 'Lau kệ', part: 'END', photoRequired: true }, 'm1');
  assert.deepEqual(gateway.seen.slice(1).map((s) => s.route), [
    'GET /api/workforce/v1/task-board?branchId=b1&weekStart=2026-12-21',
    'GET /api/workforce/v1/tasks/t1/photo',
    'GET /api/workforce/v1/task-templates?branchId=b1',
    'POST /api/workforce/v1/tasks/t1/done',
    'PUT /api/workforce/v1/task-templates/m1',
  ]);
  assert.deepEqual(gateway.seen.at(-1)!.body, { branchId: 'b1', content: 'Lau kệ', part: 'END', photoRequired: true });
});

test('máy quầy tích việc bằng phiên PIN vừa mở, không dùng phiên quản trị', async (t) => {
  const gateway = await fakeGateway(t, ({ route }) => {
    if (route === 'POST kiosk/pin-sessions') return [200, { employeeId: 'e3', employeeCode: 'NV003', name: 'Phạm Thảo Vy', kioskSessionToken: 'pin' }];
    if (route.includes('/kiosk/tasks')) return [200, { people: [], shifts: [], tasks: [] }];
    return [204];
  });
  const saved = JSON.stringify({ token: 'may', terminal: { name: 'Quầy 01', place: { id: 'b1', name: 'Cửa hàng 1' } } });
  const kiosk = createKioskService(createApi(gateway.url, memoryVault()), memoryVault(saved));
  assert.deepEqual(await kiosk.tasks(), { people: [], shifts: [], tasks: [] });
  const entered = await kiosk.enterPin('246813', 'TASKS');
  assert.ok(entered.ok);
  await kiosk.finishTask('t1', entered.session, 'data:image/jpeg;base64,AA==');
  const last = gateway.seen.at(-1)!;
  assert.equal(last.route, 'POST /api/workforce/v1/tasks/t1/done');
  assert.equal(last.headers.authorization, 'Bearer pin');
  assert.equal(last.headers['x-device-token'], 'may');
  assert.deepEqual(last.body, { photo: 'data:image/jpeg;base64,AA==' });
  assert.equal(gateway.seen[1].body!.purpose, 'TASKS');
});
