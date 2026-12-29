import type { Api } from '../../lib/api.ts';
import type { Board, OwnTask, Task, TasksService, Template, Worker } from './types.ts';

export type ServerPerson = Omit<Worker, 'employment'> & { employmentType: 'FULL_TIME' | 'PART_TIME' };

export const toWorker = ({ id, userId, name, employmentType, working }: ServerPerson): Worker => ({
  id,
  userId,
  name,
  employment: employmentType === 'FULL_TIME' ? 'full' : 'part',
  working,
});

/** Giao việc với workforce-service (T067 → T069). */
export function createTasksService(api: Api): TasksService {
  const get = <T>(path: string) => api.call<T>('GET', `workforce/v1/${path}`);
  const send = (method: string, path: string, body?: object) => api.call<void>(method, `workforce/v1/${path}`, { body });

  return {
    async board(placeId, monday) {
      const board = await get<Omit<Board, 'people'> & { people: ServerPerson[] }>(
        `task-board?branchId=${placeId}&weekStart=${monday}`,
      );
      return { ...board, people: board.people.map(toWorker) };
    },
    async all(placeId) {
      const { people, tasks } = await get<{ people: ServerPerson[]; tasks: Task[] }>(`tasks?branchId=${placeId}`);
      return { people: people.map(toWorker), tasks };
    },
    add: (branchId, task) => send('POST', 'tasks', { branchId, ...task }),
    change: (id, change) => send('PUT', `tasks/${id}`, change),
    cancel: (id) => send('POST', `tasks/${id}/cancel`),
    giveBack: (id, back) => send('POST', `tasks/${id}/return`, back),
    photo: async (id) => (await get<{ photo: string }>(`tasks/${id}/photo`)).photo,
    templates: async (placeId) => (await get<{ templates: Template[] }>(`task-templates?branchId=${placeId}`)).templates,
    saveTemplate: (branchId, draft, id) =>
      send(id ? 'PUT' : 'POST', id ? `task-templates/${id}` : 'task-templates', { branchId, ...draft }),
    removeTemplate: (id) => send('DELETE', `task-templates/${id}`),
    mine: async () => (await get<{ tasks: OwnTask[] }>('me/tasks')).tasks,
    finish: (id, photo) => send('POST', `tasks/${id}/done`, { photo }),
  };
}
