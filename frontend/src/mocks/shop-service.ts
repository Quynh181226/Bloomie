import { availableOf, cleanPhone, stockKey, totalsOf } from '../features/shop/rules.ts';
import type { CartLine, Order, Promo, ShopService, ShopState } from '../features/shop/types.ts';
import type { Saved } from '../lib/saved.ts';
import { PRODUCTS } from './shop.ts';

/** Mã giảm giá MẪU, theo Figma S-20 và BR-46. */
export const PROMOS: Promo[] = [
  { code: 'BLOOM50', label: 'giảm 50.000đ', kind: 'money', off: 50_000 },
  { code: 'FREESHIP', label: 'miễn phí giao', kind: 'ship' },
];

export const EMPTY_SHOP: ShopState = { orders: [], taken: {} };

/** Server giả cho website: đơn và số đã bán nằm trong trình duyệt của người đang xem. */
export function createMockShop(saved: Saved<ShopState>, delay = 0): ShopService {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const find = (code: string) => saved.get().orders.find((order) => order.code === code) ?? null;
  const update = (code: string, change: Partial<Order>, taken = saved.get().taken) => {
    const orders = saved.get().orders.map((order) => (order.code === code ? { ...order, ...change } : order));
    saved.set({ orders, taken });
    return orders.find((order) => order.code === code)!;
  };
  const missing = (lines: CartLine[]) =>
    lines.find((line) => {
      const product = PRODUCTS.find((p) => p.slug === line.slug);
      return !product || availableOf(product, line.variant, saved.get().taken) < line.qty;
    });
  /** Trừ số khách còn đặt được, chỉ làm khi đơn được giữ hàng. */
  const hold = (lines: CartLine[]) => {
    const taken = { ...saved.get().taken };
    for (const line of lines) {
      const key = stockKey(line.slug, line.variant);
      taken[key] = (taken[key] ?? 0) + line.qty;
    }
    return taken;
  };

  return {
    async checkPromo(code) {
      await wait();
      return PROMOS.find((promo) => promo.code === code.trim().toUpperCase()) ?? null;
    },

    async placeOrder({ lines, codes, payment, receiver }) {
      await wait();
      const soldOut = missing(lines);
      if (soldOut) return { soldOut };
      const phone = cleanPhone(receiver.phone);
      const used = saved
        .get()
        .orders.filter((order) => order.status !== 'cancelled' && order.receiver.phone === phone)
        .flatMap((order) => order.codes);
      const repeated = codes.find((code) => used.includes(code));
      if (repeated) return { promoError: `Số điện thoại này đã dùng mã ${repeated}. Bỏ mã để đặt tiếp.` };

      const items = lines.map((line) => {
        const { name, price } = PRODUCTS.find((p) => p.slug === line.slug)!;
        return { ...line, name, price };
      });
      const { subtotal, discount, shipping, total } = totalsOf(
        items,
        PROMOS.filter((promo) => codes.includes(promo.code)),
        receiver.province,
      );
      const { orders, taken } = saved.get();
      const order: Order = {
        code: `DO-${String(149 + orders.length).padStart(4, '0')}`,
        createdAt: new Date().toISOString(),
        payment,
        status: payment === 'cod' ? 'placed' : 'waiting',
        receiver: { ...receiver, phone },
        items,
        codes,
        subtotal,
        discount,
        shipping: shipping ?? 0,
        total,
      };
      // COD giữ hàng ngay, chuyển khoản chờ nhận được tiền (BR-45).
      saved.set({ orders: [...orders, order], taken: payment === 'cod' ? hold(lines) : taken });
      return { order };
    },

    async confirmTransfer(code) {
      await wait();
      const order = find(code);
      if (order?.status !== 'waiting') return order;
      const soldOut = missing(order.items);
      if (soldOut) return update(code, { status: 'refund', soldOut: order.items.find((i) => i.slug === soldOut.slug)!.name });
      return update(code, { status: 'paid' }, hold(order.items));
    },

    async cancelOrder(code) {
      await wait();
      if (find(code)?.status === 'waiting') update(code, { status: 'cancelled' });
    },

    async notifyWhenBack() {
      await wait();
    },
  };
}
