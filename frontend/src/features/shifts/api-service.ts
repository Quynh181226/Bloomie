import type { Api } from '../../lib/api.ts';
import { type ServerPerson, toWorker } from '../tasks/api-service.ts';
import type { ShiftsService, Week } from './types.ts';

type ServerWeek = Omit<Week, 'published' | 'people'> & {
  status: 'DRAFT' | 'PUBLISHED';
  people: (ServerPerson & { homePlace: string | null })[];
};

/** Ca mẫu, lịch tuần, lịch và giờ rảnh của mình với workforce-service (T060 → T063). */
export function createShiftsService(api: Api): ShiftsService {
  const call = <T = void>(method: string, path: string, body?: object) => api.call<T>(method, `workforce/v1/${path}`, { body });

  return {
    async week(placeId, monday) {
      const { status, people, ...week } = await call<ServerWeek>('GET', `schedules/${monday}?branchId=${placeId}`);
      return {
        ...week,
        published: status === 'PUBLISHED',
        people: people.map((p) => ({ ...toWorker(p), homePlace: p.homePlace })),
      };
    },
    add: (branchId, employeeId, days, hours, reason) => call('POST', 'shifts', { branchId, employeeId, days, ...hours, reason }),
    change: (id, hours, reason) => call('PUT', `shifts/${id}`, { ...hours, reason }),
    remove: (id, reason) => call('POST', `shifts/${id}/remove`, { reason }),
    copy: (branchId, monday) => call('POST', `schedules/${monday}/copy`, { branchId }),
    publish: (branchId, monday, reason) => call('POST', `schedules/${monday}/publish`, { branchId, reason }),
    saveTemplate: (branchId, template, id) =>
      call(id ? 'PUT' : 'POST', id ? `shift-templates/${id}` : 'shift-templates', { branchId, ...template }),
    removeTemplate: (id) => call('DELETE', `shift-templates/${id}`),
    mine: (monday) => call('GET', `me/schedules/${monday}`),
    answerChange: (branchId, date, answer) => call('POST', `me/shift-changes/${answer}`, { branchId, date }),
    registration: () => call('GET', 'me/availability'),
    register: (weekStart, days) => call('PUT', 'me/availability', { weekStart, days }),
  };
}
