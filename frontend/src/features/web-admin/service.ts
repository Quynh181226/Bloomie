import { api } from '@/lib/backend';
import { createMockWebAdmin } from '@/mocks/web-admin';

import { createWebAdmin } from './api-service';

export const webAdmin = api ? createWebAdmin(api) : createMockWebAdmin(250);
