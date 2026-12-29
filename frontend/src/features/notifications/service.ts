import { api } from '@/lib/backend';
import { mockNotifications } from '@/mocks/tasks-service';

import { createNotificationsService } from './api-service';

export const notificationsService = api ? createNotificationsService(api) : mockNotifications.service;
