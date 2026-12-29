import { isoDate } from '../features/products/rules.ts';
import { checkSupplier, missingOf } from '../features/purchasing/rules.ts';
import type { Order, OrderInput, Purchasing, PurchasingService, Receipt } from '../features/purchasing/types.ts';
import { ApiError } from '../lib/api.ts';
import type { MockStock } from './stock.ts';

const inDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return isoDate(date);
};

const supplier = (id: string, name: string, contact: string, phone: string, industry: 'fashion' | 'cosmetic') => ({
  id, name, contact, phone, industry, address: 'Hà Nội', active: true,
});

type Line = [itemId: string, ordered: number, received: number, price: number];
const order = (n: number, supplierId: string, status: Order['status'], ago: number, lines: Line[]): Order => ({
  id: `po${n}`,
  code: `PO-00${n}`,
  placeId: 'ch1',
  supplierId,
  status,
  orderedOn: inDays(-ago),
  expectedOn: inDays(5 - ago),
  note: '',
  cancelReason: '',
  reorderOf: null,
  lines: lines.map(([itemId, ordered, received, price]) => ({ itemId, ordered, received, price })),
});

const receipt = (n: number, from: Order, receiver: string, delivered: number, rejected: number): Receipt => ({
  id: `pn${n}`,
  code: `PN-00${n}`,
  placeId: from.placeId,
  orderId: from.id,
  supplierId: from.supplierId,
  status: 'confirmed',
  noOrderReason: '',
  receiver,
  deliverer: 'Anh Khoa',
  day: from.expectedOn!,
  lines: from.lines.map((l, i) => ({
    id: `pn${n}-${i}`,
    itemId: l.itemId,
    lotNo: from.supplierId === 'ncc1' ? 'L1026' : null,
    expiry: from.supplierId === 'ncc1' ? inDays(660) : null,
    delivered,
    rejected,
    reason: rejected ? 'DAMAGED' : null,
    decision: null,
    cost: l.price,
    priceDiffers: false,
  })),
});

/** DỮ LIỆU GIẢ cho các màn Mua hàng, tên nhà cung cấp theo Figma W-50. */
function seed(): Purchasing {
  const orders = [
    order(61, 'ncc3', 'draft', 0, [['ASM-TR-S', 30, 0, 165_000], ['ASM-TR-M', 30, 0, 165_000]]),
    order(60, 'ncc1', 'sent', 4, [['KCN-50ML', 200, 0, 155_000]]),
    order(59, 'ncc4', 'received', 8, [['VHM-S', 80, 52, 170_000]]),
    order(57, 'ncc1', 'received', 24, [['KCN-50ML', 40, 34, 130_000]]),
  ];
  return {
    suppliers: [
      supplier('ncc1', 'Mộc Skin Việt Nam', 'Chị Hạnh', '0900000220', 'cosmetic'),
      supplier('ncc2', 'Hạ Cosmetics', 'Anh Phúc', '0900000221', 'cosmetic'),
      supplier('ncc3', 'Xưởng may Linen Nhà', 'Cô Tư', '0900000222', 'fashion'),
      supplier('ncc4', 'Bloomie Studio', 'Chị Mai', '0900000223', 'fashion'),
    ],
    orders,
    receipts: [receipt(41, orders[2], 'Đỗ Quốc Bảo', 52, 0), receipt(39, orders[3], 'Phạm Thảo Vy', 36, 2)],
  };
}

const refuse = (detail: string) => new ApiError(409, { detail });

/** Giữ dữ liệu trong bộ nhớ, tải lại trang là về ban đầu. Màn hình đã soát dữ liệu nên ở đây chỉ ghi lại. */
export function createMockPurchasing(stock: MockStock, delay = 0): PurchasingService {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  let data = seed();
  let lastOrder = 61;
  let lastReceipt = 41;

  const setOrder = (id: string, change: (o: Order) => Partial<Order>) => {
    data = { ...data, orders: data.orders.map((o) => (o.id === id ? { ...o, ...change(o) } : o)) };
  };
  function addOrder(input: OrderInput, reorderOf: string | null) {
    const n = ++lastOrder;
    const { sent, lines, ...rest } = input;
    const made: Order = {
      ...rest,
      id: `po${n}`,
      code: `PO-${String(n).padStart(4, '0')}`,
      status: sent ? 'sent' : 'draft',
      cancelReason: '',
      reorderOf,
      lines: lines.map(({ itemId, quantity, price }) => ({ itemId, ordered: quantity, received: 0, price })),
    };
    data = { ...data, orders: [made, ...data.orders] };
    return made.id;
  }

  return {
    async load() {
      await wait();
      return data;
    },
    async saveSupplier(input, id) {
      await wait();
      const { name } = checkSupplier(input, data.suppliers, id);
      if (name) throw refuse(`${name}.`);
      const suppliers = id
        ? data.suppliers.map((s) => (s.id === id ? { ...s, ...input } : s))
        : [...data.suppliers, { ...input, id: `ncc${data.suppliers.length + 1}`, active: true }];
      data = { ...data, suppliers };
    },
    async setSupplierActive(id, active) {
      await wait();
      data = { ...data, suppliers: data.suppliers.map((s) => (s.id === id ? { ...s, active } : s)) };
    },
    async saveOrder(input, id) {
      await wait();
      if (!id) return addOrder(input, null);
      const { sent, lines, ...rest } = input;
      setOrder(id, () => ({
        ...rest,
        status: sent ? 'sent' : 'draft',
        lines: lines.map(({ itemId, quantity, price }) => ({ itemId, ordered: quantity, received: 0, price })),
      }));
      return id;
    },
    async cancelOrder(id, reason) {
      await wait();
      setOrder(id, () => ({ status: 'cancelled', cancelReason: reason }));
      data = { ...data, receipts: data.receipts.filter((r) => r.orderId !== id) };
    },
    async reorder(id) {
      await wait();
      const again = data.orders.find((o) => o.reorderOf === id && o.status !== 'cancelled');
      if (again) throw refuse(`Phần thiếu đã được đặt lại ở đơn ${again.code}.`);
      const from = data.orders.find((o) => o.id === id)!;
      const lines = from.lines.filter(missingOf).map((l) => ({ itemId: l.itemId, quantity: missingOf(l), price: l.price! }));
      return addOrder({ ...from, orderedOn: inDays(0), expectedOn: null, note: '', sent: false, lines }, id);
    },
    async saveReceipt({ confirm, lines, placeId, orderId, supplierId, noOrderReason, deliverer }, id) {
      await wait();
      const from = data.orders.find((o) => o.id === orderId);
      const priceOf = (itemId: string) => from?.lines.find((l) => l.itemId === itemId)?.price ?? null;
      const old = data.receipts.find((r) => r.id === id);
      const n = old ? 0 : ++lastReceipt;
      const saved: Receipt = {
        id: old?.id ?? `pn${n}`,
        code: old?.code ?? `PN-${String(n).padStart(4, '0')}`,
        placeId,
        orderId,
        supplierId: from?.supplierId ?? supplierId!,
        status: confirm ? 'confirmed' : 'draft',
        noOrderReason,
        receiver: 'Bạn',
        deliverer,
        day: inDays(0),
        lines: lines.map((l, i) => {
          const cost = l.cost ?? priceOf(l.itemId) ?? 0;
          return { ...l, id: `${old?.id ?? n}-${i}`, cost, priceDiffers: priceOf(l.itemId) !== null && priceOf(l.itemId) !== cost };
        }),
      };
      data = { ...data, receipts: [saved, ...data.receipts.filter((r) => r.id !== id)] };
      if (!confirm) return saved.id;
      const accepted = lines.map((l) => ({ ...l, quantity: l.delivered - l.rejected })).filter((l) => l.quantity > 0);
      await stock.receive(placeId, accepted);
      if (from) {
        const got = (itemId: string) => accepted.reduce((sum, l) => sum + (l.itemId === itemId ? l.quantity : 0), 0);
        setOrder(from.id, (o) => ({ status: 'received', lines: o.lines.map((l) => ({ ...l, received: got(l.itemId) })) }));
      }
      return saved.id;
    },
    async correctPrices(id, prices) {
      await wait();
      const costOf = new Map(prices.map((p) => [p.lineId, p.cost]));
      data = {
        ...data,
        receipts: data.receipts.map((r) => {
          if (r.id !== id) return r;
          const from = data.orders.find((o) => o.id === r.orderId);
          return {
            ...r,
            lines: r.lines.map((l) => {
              const cost = costOf.get(l.id) ?? l.cost;
              const asked = from?.lines.find((o) => o.itemId === l.itemId)?.price;
              return { ...l, cost, priceDiffers: asked !== undefined && asked !== cost };
            }),
          };
        }),
      };
    },
  };
}
