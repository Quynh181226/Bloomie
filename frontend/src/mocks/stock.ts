import { isoDate } from '../features/products/rules.ts';
import { itemName, NEAR_DAYS } from '../features/stock/rules.ts';
import type { Balance, StockItem, StockService } from '../features/stock/types.ts';
import { ApiError } from '../lib/api.ts';
import type { MockCatalog } from './products.ts';

const inDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return isoDate(date);
};

type Incoming = { itemId: string; lotNo: string | null; expiry: string | null; quantity: number };

/** Màn Mua hàng giả báo số vừa nhập kho về đây. */
export type MockStock = StockService & { receive(placeId: string, lines: Incoming[]): Promise<void> };

/** DỮ LIỆU GIẢ cho màn Kho. Chia số của màn Hàng hóa ra từng biến thể và lô, để hai màn luôn khớp nhau. */
export function createMockStock(catalog: MockCatalog, delay = 0): MockStock {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  let balances: Balance[] | null = null;

  async function read() {
    const { products, categories } = await catalog.load();
    const industryOf = new Map(categories.map((c) => [c.id, c.industry]));
    const items = products.flatMap((p) =>
      p.variants.map(({ price: _, ...v }): StockItem => ({
        ...v,
        id: v.sku,
        product: p.name,
        industry: industryOf.get(p.categoryId)!,
        minStock: p.minStock,
        hidden: p.hidden,
      })),
    );
    balances ??= products.flatMap((p) =>
      Object.entries(p.available).flatMap(([placeId, total]) =>
        p.variants.flatMap(({ sku }, i): Balance[] => {
          const share = Math.floor(total / p.variants.length) + (i < total % p.variants.length ? 1 : 0);
          const row = { placeId, itemId: sku, lotNo: null, expiry: null, onHand: share, reserved: 0, tester: 0 };
          if (industryOf.get(p.categoryId) !== 'cosmetic')
            // Một áo đang giữ cho đơn website, để cột Giữ đơn có số.
            return [i === 0 && share ? { ...row, onHand: share + 1, reserved: 1 } : row];
          const late = { ...row, lotNo: 'L1026', expiry: inDays(660) };
          if (i > 0 || share < 10) return [late];
          return [
            { ...row, lotNo: 'L0726', expiry: inDays(45), onHand: 5, tester: 1 },
            { ...late, onHand: share - 5 },
          ];
        }),
      ),
    );
    return { items, balances };
  }

  return {
    async load() {
      await wait();
      return { ...(await read()), nearDays: NEAR_DAYS };
    },
    async open({ placeId, lines }) {
      await wait();
      const now = await read();
      const again = lines.find((l) => now.balances.some((b) => b.placeId === placeId && b.itemId === l.itemId));
      if (again) {
        const name = itemName(now.items.find((i) => i.id === again.itemId)!);
        throw new ApiError(409, { detail: `${name} đã có tồn ở nơi này rồi nên không nhập đầu kỳ được nữa.` });
      }
      balances = [
        ...now.balances,
        ...lines.map(({ itemId, lotNo = null, expiry = null, quantity }) => ({
          placeId,
          itemId,
          lotNo,
          expiry,
          onHand: quantity,
          reserved: 0,
          tester: 0,
        })),
      ];
      for (const { itemId, quantity } of lines) catalog.addStock(itemId, placeId, quantity);
    },
    async receive(placeId, lines) {
      const now = await read();
      balances = [...now.balances];
      for (const { itemId, lotNo, expiry, quantity } of lines) {
        const at = balances.findIndex((b) => b.placeId === placeId && b.itemId === itemId && b.lotNo === lotNo);
        if (at < 0) balances.push({ placeId, itemId, lotNo, expiry, onHand: quantity, reserved: 0, tester: 0 });
        else balances[at] = { ...balances[at], onHand: balances[at].onHand + quantity };
        catalog.addStock(itemId, placeId, quantity);
      }
    },
  };
}
