import { api } from '@/lib/backend';
import { mockUser } from '@/mocks/auth';
import { createMockStaff } from '@/mocks/staff';

import { createStaffService } from './api-service';

export const staffService = api ? createStaffService(api) : createMockStaff(mockUser, 250);
