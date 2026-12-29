import { mockStock } from '@/features/stock/service';
import { api } from '@/lib/backend';
import { createMockPurchasing } from '@/mocks/purchasing';

import { createPurchasingService } from './api-service';

export const purchasingService = api ? createPurchasingService(api) : createMockPurchasing(mockStock, 250);
