import type { Api } from '../../lib/api.ts';
import type { Industry } from '../products/types.ts';
import { NEAR_DAYS } from './rules.ts';
import type { Balance, StockItem, StockService } from './types.ts';

type ServerStock = {
  variants: (Pick<StockItem, 'id' | 'sku' | 'barcode' | 'product' | 'minStock' | 'hidden'> & {
    size: string | null;
    color: string | null;
    volume: string | null;
    industry: string;
  })[];
  balances: (Omit<Balance, 'placeId' | 'itemId'> & { branchId: string; variantId: string })[];
};

/** Tồn kho với commerce-service (T046, T047). Ngưỡng cận hạn nằm ở Cài đặt của identity-service. */
export function createStockService(api: Api): StockService {
  return {
    async load(readsSettings) {
      const [{ variants, balances }, settings] = await Promise.all([
        api.call<ServerStock>('GET', 'commerce/v1/stock'),
        readsSettings ? api.call<{ values: { nearExpiryDays: number } }>('GET', 'identity/v1/settings') : null,
      ]);
      return {
        items: variants.map(({ size, color, volume, industry, ...v }) => ({
          ...v,
          industry: industry.toLowerCase() as Industry,
          ...(size && { size }),
          ...(color && { color }),
          ...(volume && { volume }),
        })),
        balances: balances.map(({ branchId, variantId, ...b }) => ({ ...b, placeId: branchId, itemId: variantId })),
        nearDays: settings?.values.nearExpiryDays ?? NEAR_DAYS,
      };
    },
    async open({ placeId, startDate, lines }) {
      await api.call('POST', 'commerce/v1/stock/opening', {
        body: { branchId: placeId, startDate, lines: lines.map(({ itemId, ...line }) => ({ variantId: itemId, ...line })) },
      });
    },
  };
}
