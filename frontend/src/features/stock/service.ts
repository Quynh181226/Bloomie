import { mockCatalog } from '@/features/products/service';
import { api } from '@/lib/backend';
import { createMockStock } from '@/mocks/stock';

import { createStockService } from './api-service';

export const stockService = api ? createStockService(api) : createMockStock(mockCatalog, 250);
