import { api } from '@/lib/backend';
import { mockUser } from '@/mocks/auth';
import { mockNotifications, mockShifts } from '@/mocks/tasks-service';
import { createMockTimesheet } from '@/mocks/timesheet';

import { createTimesheetService } from './api-service';

export const timesheetService = api
  ? createTimesheetService(api)
  : createMockTimesheet(mockUser, mockShifts.published, () => Date.now(), 250, mockNotifications.tell);
