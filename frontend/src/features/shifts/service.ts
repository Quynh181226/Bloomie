import { api } from '@/lib/backend';
import { mockShifts } from '@/mocks/tasks-service';

import { createShiftsService } from './api-service';

export const shiftsService = api ? createShiftsService(api) : mockShifts.service;
