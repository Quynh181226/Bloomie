import type { Api } from '../../lib/api.ts';
import type { NotificationsService } from './types.ts';

const PATH = 'notification/v1/notifications';

/** Hộp thư của mình với notification-service (T063). */
export const createNotificationsService = (api: Api): NotificationsService => ({
  mine: () => api.call('GET', PATH),
  read: (id) => api.call('POST', `${PATH}/${id}/read`),
});
