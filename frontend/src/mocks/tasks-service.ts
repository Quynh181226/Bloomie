import { mockUser } from './auth';
import { createMockNotifications } from './notifications';
import { createMockShifts } from './shifts';
import { createMockTasks } from './tasks';

/** Một bản dùng chung: công bố lịch xong thì Giao việc có ca, máy quầy tích xong thì Giao việc thấy ngay. */
export const mockNotifications = createMockNotifications(mockUser, () => Date.now(), 250);
export const mockShifts = createMockShifts(() => Date.now(), 250, mockUser, mockNotifications.tell);
export const mockTasks = createMockTasks(mockUser, () => Date.now(), 250, mockShifts.published, mockNotifications.tell);
