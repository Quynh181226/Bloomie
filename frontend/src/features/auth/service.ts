import { Platform } from 'react-native';

import { api } from '@/lib/backend';
import { mockAuthService } from '@/mocks/auth';

import { createAuthService } from './api-service';
import type { AuthService } from './types';

export const authService: AuthService = api
  ? createAuthService(api, Platform.OS === 'web' ? 'ADMIN_WEB' : 'STAFF_APP')
  : mockAuthService;
