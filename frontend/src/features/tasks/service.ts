import { api } from '@/lib/backend';
import { mockTasks } from '@/mocks/tasks-service';

import { createTasksService } from './api-service';

export const tasksService = api ? createTasksService(api) : mockTasks.service;
