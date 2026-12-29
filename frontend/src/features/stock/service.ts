import { mockCatalog } from '@/features/products/service';
import { api } from '@/lib/backend';
import { createMockStock } from '@/mocks/stock';

import { createStockService } from './api-service';

/** Màn Mua hàng giả nhập kho vào đúng số liệu này. */
export const mockStock = createMockStock(mockCatalog, 250);
export const stockService = api ? createStockService(api) : mockStock;
