import { canCancel, canReturn, cleanCode } from '../features/shop/orders.ts';
import { canCancelTicket, checkBank, isFault, leftToReturn, refundFor, swapOf } from '../features/shop/returns.ts';
import { addLine, availableOf, cleanPhone, dayMonth, promoFits, stockKey, totalsOf } from '../features/shop/rules.ts';
import type { CartLine, Order, OrderItem, Promo, ReturnItem, ReturnTicket, ShopService, ShopState } from '../features/shop/types.ts';
import type { Saved } from '../lib/saved.ts';
import { PRODUCTS } from './shop.ts';

/** Mã giảm giá MẪU, theo Figma S-06, S-20 và BR-46. */
export const PROMOS: Promo[] = [
  { code: 'BLOOM50', label: 'giảm 50.000đ', kind: 'money', off: 50_000, min: 500_000 },
  { code: 'FREESHIP', label: 'miễn phí giao', kind: 'ship' },
];

export const EMPTY_SHOP: ShopState = { orders: [], returns: [], bills: [], reviews: [], taken: {} };

/** Mã đơn mới nối tiếp mã lớn nhất, đơn đầu tiên là DO-0149 như trên Figma. */
const nextCode = (orders: Order[]) =>
  `DO-${String(Math.max(148, ...orders.map((order) => Number(order.code.slice(3)))) + 1).padStart(4, '0')}`;

/** TH là phiếu trả, DH là phiếu đổi. Phiếu mới đầu tiên là TH-0039 và DH-0021 như trên Figma. */
const nextTicket = (returns: ReturnTicket[], kind: ReturnTicket['kind']) => {
  const [head, first] = kind === 'refund' ? ['TH', 39] : ['DH', 21];
  const used = returns.filter((t) => t.kind === kind).map((t) => Number(t.code.slice(3)));
  return `${head}-${String(Math.max(Number(first) - 1, ...used) + 1).padStart(4, '0')}`;
};

/** Server giả cho website: đơn và số đã bán nằm trong trình duyệt của người đang xem. */
export function createMockShop(saved: Saved<ShopState>, delay = 0): ShopService {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  const now = () => new Date().toISOString();
  const find = (code: string) => saved.get().orders.find((order) => order.code === code) ?? null;
  const update = (code: string, change: Partial<Order>, taken = saved.get().taken) => {
    const orders = saved.get().orders.map((order) => (order.code === code ? { ...order, ...change } : order));
    saved.set({ ...saved.get(), orders, taken });
    return orders.find((order) => order.code === code)!;
  };
  const missing = (lines: CartLine[]) =>
    lines.find((line) => {
      const product = PRODUCTS.find((p) => p.slug === line.slug);
      return !product || availableOf(product, line.variant, saved.get().taken) < line.qty;
    });
  /** Trừ số khách còn đặt được khi đơn được giữ hàng, `sign` là -1 thì trả lại. */
  const hold = (lines: CartLine[], sign = 1) => {
    const taken = { ...saved.get().taken };
    for (const line of lines) {
      const key = stockKey(line.slug, line.variant);
      taken[key] = Math.max(0, (taken[key] ?? 0) + sign * line.qty);
    }
    return taken;
  };

  const findTicket = (code: string) => saved.get().returns.find((t) => t.code === code) ?? null;
  const updateTicket = (ticket: ReturnTicket, change: Partial<ReturnTicket>, taken = saved.get().taken) => {
    const next = { ...ticket, ...change };
    saved.set({ ...saved.get(), returns: saved.get().returns.map((t) => (t.code === ticket.code ? next : t)), taken });
    return next;
  };
  /** Món mới cần giữ. Đổi hai món sang cùng một lựa chọn thì cộng số lượng. */
  const swaps = (items: ReturnItem[]) =>
    items.reduce<CartLine[]>((all, { to, qty }) => (to ? addLine(all, { slug: to.slug, variant: to.variant, qty }) : all), []);

  return {
    async checkPromo(code) {
      await wait();
      const typed = code.trim().toUpperCase();
      const promo = PROMOS.find((p) => p.code === typed);
      return promo ? { promo } : { error: `Mã ${typed} không có hoặc đã hết hạn.` };
    },

    async placeOrder({ lines, codes, payment, receiver, owner }) {
      await wait();
      const gone = missing(lines);
      if (gone) {
        const product = PRODUCTS.find((p) => p.slug === gone.slug);
        return { soldOut: { ...gone, qty: product ? availableOf(product, gone.variant, saved.get().taken) : 0 } };
      }
      const items = lines.map((line) => {
        const { name, price } = PRODUCTS.find((p) => p.slug === line.slug)!;
        return { ...line, name, price };
      });
      // Đơn chưa đủ mức của mã thì mã không được tính và không mất lượt dùng.
      const goods = items.reduce((sum, item) => sum + item.price * item.qty, 0);
      const promos = PROMOS.filter((promo) => codes.includes(promo.code) && promoFits(promo, goods));
      const phone = cleanPhone(receiver.phone);
      const used = saved
        .get()
        .orders.filter((order) => order.status !== 'cancelled' && order.receiver.phone === phone)
        .flatMap((order) => order.codes);
      const repeated = promos.find((promo) => used.includes(promo.code));
      if (repeated) return { error: `Số điện thoại này đã dùng mã ${repeated.code}. Bỏ mã để đặt tiếp.` };

      const { subtotal, discount, shipping, total } = totalsOf(items, promos, receiver.province);
      const { orders, taken } = saved.get();
      const order: Order = {
        code: nextCode(orders),
        createdAt: now(),
        payment,
        status: 'new',
        times: {},
        receiver: { ...receiver, phone },
        items,
        codes: promos.map((promo) => promo.code),
        ...(owner ? { owner } : {}),
        ...promos.reduce((all, promo) => (promo.kind === 'money' && promo.min ? { min: promo.min } : all), {}),
        subtotal,
        discount,
        shipping: shipping ?? 0,
        total,
      };
      // COD giữ hàng ngay, chuyển khoản chờ nhận được tiền (BR-45).
      saved.set({ ...saved.get(), orders: [...orders, order], taken: payment === 'cod' ? hold(lines) : taken });
      return { order };
    },

    async confirmTransfer(code) {
      await wait();
      const order = find(code);
      if (order?.status !== 'new' || order.payment !== 'transfer') return order;
      const at = now();
      const soldOut = missing(order.items);
      if (soldOut) {
        const { name } = order.items.find((i) => i.slug === soldOut.slug)!;
        return update(code, { status: 'cancelled', paidAt: at, soldOut: name, times: { ...order.times, cancelled: at } });
      }
      return update(code, { status: 'packing', paidAt: at, times: { ...order.times, packing: at } }, hold(order.items));
    },

    async findOrder(code, phone) {
      await wait();
      const order = find(cleanCode(code));
      return order?.receiver.phone === cleanPhone(phone) ? order : null;
    },

    async cancelOrder(code, cancelReason) {
      await wait();
      const order = find(code);
      if (!order || !canCancel(order)) return order;
      const held = order.payment === 'cod' || !!order.paidAt;
      return update(
        code,
        { status: 'cancelled', cancelReason, times: { ...order.times, cancelled: now() } },
        held ? hold(order.items, -1) : undefined,
      );
    },

    async sendReturn({ order: code, kind, reason, items, photos, way, bank }) {
      await wait();
      const order = find(code);
      const { returns } = saved.get();
      if (!order || !canReturn(order, new Date())) return { error: 'Đơn này đã hết hạn đổi trả.' };
      const left = leftToReturn(order, returns);
      if (!items.length || items.some(({ line, qty }) => !(qty > 0 && qty <= (left[line] ?? 0)))) {
        return { error: 'Món này đã có phiếu đổi trả khác.' };
      }
      if (isFault(reason) && !photos.length) return { error: 'Hàng lỗi hoặc giao nhầm cần ít nhất một ảnh.' };

      const picked: ReturnItem[] = [];
      let amount = 0;
      if (kind === 'refund') {
        for (const { line, qty } of items) picked.push({ ...order.items[line], line, qty });
        amount = refundFor(order, returns, items, reason).amount;
        if (amount <= 0) return { error: 'Số tiền hoàn là 0đ nên chỉ đổi món được.' };
      } else {
        for (const { line, qty, to } of items) {
          const old = order.items[line];
          const product = PRODUCTS.find((p) => p.slug === to?.slug);
          if (!product || !to || (to.slug === old.slug && to.variant === old.variant)) return { error: 'Chọn món muốn đổi sang.' };
          const { diff, tooCheap } = swapOf(old.price, product.price, qty);
          if (tooCheap) return { error: `${product.name} rẻ hơn một nửa nên không đổi được. Chọn Hoàn tiền rồi mua món mới.` };
          const next: OrderItem = { ...to, qty, name: product.name, price: product.price };
          picked.push({ ...old, line, qty, to: next });
          amount -= diff;
        }
        const gone = missing(swaps(picked));
        if (gone) return { error: `${PRODUCTS.find((p) => p.slug === gone.slug)!.name} ${gone.variant} vừa hết hàng.` };
      }
      if (amount > 0 && (!bank || Object.keys(checkBank(bank)).length)) return { error: 'Còn thiếu tài khoản nhận tiền.' };

      const ticket: ReturnTicket = {
        code: nextTicket(returns, kind),
        kind, order: code, createdAt: now(), status: 'pending', times: {}, reason, items: picked, photos, way, amount,
        ...(amount > 0 && bank ? { bank: { name: bank.bank, owner: bank.owner.trim(), last4: bank.account.replace(/\D/g, '').slice(-4) } } : {}),
      };
      // Giữ sẵn món mới từ lúc khách gửi yêu cầu đổi.
      saved.set({ ...saved.get(), returns: [...returns, ticket], taken: hold(swaps(picked)) });
      return { ticket };
    },

    async cancelReturn(code) {
      await wait();
      const ticket = findTicket(code);
      if (!ticket || !canCancelTicket(ticket)) return ticket;
      return updateTicket(ticket, { status: 'cancelled', times: { ...ticket.times, cancelled: now() } }, hold(swaps(ticket.items), -1));
    },

    async addReturnPhotos(code, photos) {
      await wait();
      const ticket = findTicket(code);
      if (ticket?.status !== 'info' || !photos.length) return ticket;
      return updateTicket(ticket, { status: 'pending', photos: [...ticket.photos, ...photos], note: undefined });
    },

    async changeBank(code, { bank, owner, account }) {
      await wait();
      const ticket = findTicket(code);
      if (!ticket?.bankWrong) return ticket;
      return updateTicket(ticket, { bank: { name: bank, owner: owner.trim(), last4: account.replace(/\D/g, '').slice(-4) }, bankWrong: undefined });
    },

    async sendReviews(code, name, drafts) {
      await wait();
      const order = find(code);
      if (order?.status !== 'completed') return 0;
      const { reviews } = saved.get();
      const today = new Date();
      const added = drafts.flatMap(({ line, stars, text, photos }) => {
        const item = order.items[line];
        const written = reviews.some((r) => r.order === code && r.slug === item?.slug && r.variant === item.variant);
        if (!item || written || !(stars >= 1 && stars <= 5)) return [];
        return { order: code, slug: item.slug, variant: item.variant, name, stars, text: text.trim(), photos, date: `${dayMonth(today)}/${today.getFullYear()}` };
      });
      saved.set({ ...saved.get(), reviews: [...added, ...reviews] });
      return added.length;
    },

    async notifyWhenBack() {
      await wait();
    },

    async sendMessage() {
      await wait();
    },
  };
}
