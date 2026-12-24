import { mockUser } from './auth';
import { createMockTasks } from './tasks';

/** Một bản dùng chung để máy quầy tích xong thì màn Giao việc thấy ngay. */
export const mockTasks = createMockTasks(mockUser, () => Date.now(), 250);
