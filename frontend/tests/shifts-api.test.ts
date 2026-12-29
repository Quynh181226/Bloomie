import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createShiftsService } from '../src/features/shifts/api-service.ts';
import { createApi } from '../src/lib/api.ts';
import { fakeGateway, memoryVault } from './server.ts';

const PERSON = { id: 'e3', userId: 'u3', name: 'Phạm Thảo Vy', employmentType: 'PART_TIME', homePlace: 'Cửa hàng 2', working: true };
const WEEK = { status: 'PUBLISHED', publishedAt: null, understaffReason: null, people: [PERSON], shifts: [], availability: [], templates: [] };

test('lịch tuần: đổi dữ liệu server sang dạng app dùng và gọi đúng đường dẫn', async (t) => {
  const gateway = await fakeGateway(t, ({ route }) => {
    if (route === 'POST auth/refresh') return [200, { accessToken: 'a', refreshToken: 'r' }];
    if (route.includes('schedules/2026-12-28?')) return [200, WEEK];
    if (route.endsWith('/copy')) return [200, { copied: 3, skipped: 1 }];
    return [204];
  });
  const service = createShiftsService(createApi(gateway.url, memoryVault('r')));
  const week = await service.week('b1', '2026-12-28');
  assert.equal(week.published, true);
  assert.deepEqual(week.people, [{ id: 'e3', userId: 'u3', name: 'Phạm Thảo Vy', employment: 'part', homePlace: 'Cửa hàng 2', working: true }]);
  assert.deepEqual(await service.copy('b1', '2026-12-28'), { copied: 3, skipped: 1 });
  await service.add('b1', 'e3', ['2026-12-28'], { templateId: 'm1' }, '');
  await service.change('s1', { start: '08:00', end: '16:00' }, 'Đổi ca');
  await service.remove('s1', '');
  await service.publish('b1', '2026-12-28', 'Thiếu người');
  await service.removeTemplate('m1');
  assert.deepEqual(gateway.seen.slice(1).map((s) => s.route), [
    'GET /api/workforce/v1/schedules/2026-12-28?branchId=b1',
    'POST /api/workforce/v1/schedules/2026-12-28/copy',
    'POST /api/workforce/v1/shifts',
    'PUT /api/workforce/v1/shifts/s1',
    'POST /api/workforce/v1/shifts/s1/remove',
    'POST /api/workforce/v1/schedules/2026-12-28/publish',
    'DELETE /api/workforce/v1/shift-templates/m1',
  ]);
  assert.deepEqual(gateway.seen[3].body, { branchId: 'b1', employeeId: 'e3', days: ['2026-12-28'], templateId: 'm1', reason: '' });
  assert.deepEqual(gateway.seen[4].body, { start: '08:00', end: '16:00', reason: 'Đổi ca' });
});
