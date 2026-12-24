import type { Place } from '@/features/auth/types';
import { api } from '@/lib/backend';
import { mockPlaceId } from '@/mocks/places';
import { createMockCatalog } from '@/mocks/products';

import { createCatalogService } from './api-service';

/** Màn Kho giả dùng chung số liệu với màn Hàng hóa giả. */
export const mockCatalog = createMockCatalog(250);
export const catalogService = api ? createCatalogService(api) : mockCatalog;

/** Mã nơi trong số khả dụng. null là cộng mọi nơi. */
export const stockPlaceId = (place: Place | null) => (api ? (place?.id ?? null) : mockPlaceId(place));
