import { type Api, ApiError, reasonOf } from '../../lib/api.ts';
import type { Saved } from '../../lib/saved.ts';
import { checkBank } from './returns.ts';
import { stockKey } from './rules.ts';
import { type ServerProduct, type ServerSite, shelfOf, toPromo, type ServerPromo, variantName } from './shelf.ts';
import type {
  Address, Booking, BookingService, CodeResult, Customer, CustomerService, Order, OrderItem, ReturnReason, ReturnTicket, ShopService, ShopState,
} from './types.ts';

const BASE = 'commerce/v1/shop/';

/** Kho và đơn đã mở trong thẻ, `store.ts` giữ. Server trả gì thì ghi vào đây, các màn tự cập nhật. */
export type ShopStores = {
  shop: Saved<ShopState>;
  customers: Saved<Customer[]>;
  /** Email khách đang đăng nhập. */
  session: Saved<string>;
  bookings: Saved<Booking[]>;
  /** Phiên của khách, tách khỏi phiên nhân viên. */
  token: Saved<string>;
  /** Mã đơn → số điện thoại đã đọc đúng, để hỏi lại server. */
  opened: Saved<Record<string, string>>;
  /** Giờ đã hết chỗ: cửa hàng → ngày → các giờ. */
  slots: Saved<Record<string, Record<string, string[]>>>;
};
export type Snapshot = { site: ServerSite; products: ServerProduct[] };

type Line = { slug: string; variant: string; name: string; qty: number; price: number; paid: number; reviewed?: boolean };
type Event = { status: string; at: string };
type ServerOrder = {
  code: string; createdAt: string; payment: string; status: string; paidAt: string | null; cancelReason: string | null; carrier: Order['carrier'] | null;
  receiver: Omit<Order['receiver'], 'note'> & { note: string | null }; items: Line[]; codes: string[]; subtotal: number; discount: number; shipping: number;
  total: number; min: number | null; soldOut: string | null; refundedAt: string | null; events: Event[];
};
type ServerTicket = {
  code: string; kind: string; order: string; createdAt: string; status: string; reason: string; photos: string[]; way: string; amount: number;
  items: (Line & { line: number; to: Omit<Line, 'paid'> | null })[]; bank: { name: string; account: string; owner: string } | null; bankWrong: boolean;
  note: string | null; reference: string | null; events: Event[];
};
type ServerBooking = Omit<Booking, 'kind' | 'status' | 'note' | 'owner'> & { kind: string; status: string; note: string | null };
type ServerProfile = Omit<Customer, 'phone' | 'size' | 'shoe' | 'skin'> & Record<'phone' | 'size' | 'shoe' | 'skin', string | null>;
type Me = { profile: ServerProfile; orders: ServerOrder[]; returns: ServerTicket[]; bookings: ServerBooking[] };

const REASONS: Record<ReturnReason, string> = { fit: 'NOT_FIT', mind: 'CHANGE_MIND', defect: 'DEFECT', wrong: 'WRONG_ITEM' };
const TICKET: Record<string, ReturnTicket['status']> = {
  PENDING: 'pending', NEED_INFO: 'info', AWAITING_GOODS: 'waiting', INSPECTING: 'checking', AWAITING_REFUND: 'paying', DONE: 'done', REJECTED: 'rejected', CANCELLED: 'cancelled',
};
/** Lúc vào từng trạng thái, lần sau cùng thì lấy. */
const timesOf = (events: Event[], name: (status: string) => string) => Object.fromEntries(events.map(({ status, at }) => [name(status), at]));
const lower = (text: string) => text.toLowerCase();
const itemOf = ({ slug, variant, name, qty, price, paid, reviewed }: Line): OrderItem => ({ slug, variant, name, qty, price, paid, ...(reviewed && { reviewed }) });

export function toOrder(o: ServerOrder, owner?: string): Order {
  return {
    code: o.code, createdAt: o.createdAt, payment: lower(o.payment) as Order['payment'], status: lower(o.status) as Order['status'],
    times: timesOf(o.events, lower), receiver: { ...o.receiver, note: o.receiver.note ?? '' }, items: o.items.map(itemOf),
    codes: o.codes, subtotal: o.subtotal, discount: o.discount, shipping: o.shipping ?? 0, total: o.total,
    ...(o.paidAt && { paidAt: o.paidAt }), ...(o.cancelReason && { cancelReason: o.cancelReason }), ...(o.carrier && { carrier: o.carrier }),
    ...(o.min && { min: o.min }), ...(o.soldOut && { soldOut: o.soldOut }), ...(o.refundedAt && { refundedAt: o.refundedAt }), ...(owner && { owner }),
  };
}

export function toTicket(t: ServerTicket, photoUrl: (id: string) => string): ReturnTicket {
  return {
    code: t.code, kind: lower(t.kind) as ReturnTicket['kind'], order: t.order, createdAt: t.createdAt, status: TICKET[t.status], times: timesOf(t.events, (s) => TICKET[s]),
    reason: (Object.keys(REASONS) as ReturnReason[]).find((key) => REASONS[key] === t.reason)!,
    items: t.items.map(({ line, to, ...item }) => ({ ...itemOf(item), line, ...(to && { to: { slug: to.slug, variant: to.variant, name: to.name, qty: item.qty, price: to.price } }) })),
    photos: t.photos.map(photoUrl), way: lower(t.way) as ReturnTicket['way'], amount: t.amount,
    ...(t.bank && { bank: { name: t.bank.name, owner: t.bank.owner, last4: t.bank.account.slice(-4) } }), ...(t.bankWrong && { bankWrong: true }),
    ...(t.note && { note: t.note }), ...(t.reference && { transaction: t.reference }),
  };
}

export function toBooking(b: ServerBooking, owner?: string): Booking {
  return {
    id: b.id, kind: lower(b.kind) as Booking['kind'], store: b.store, date: b.date, time: b.time.slice(0, 5), name: b.name, phone: b.phone, note: b.note ?? '',
    status: b.status === 'BOOKED' ? 'booked' : 'cancelled', ...(owner && { owner }),
  };
}

const toCustomer = (p: ServerProfile): Customer => ({
  email: p.email, name: p.name, phone: p.phone ?? '', addresses: p.addresses, favorites: p.favorites, size: p.size ?? '', shoe: p.shoe ?? '', skin: p.skin ?? '', news: p.news,
});

/** Mã của server → món trong giỏ. */
const keysOf = (rows: ServerProduct[]) =>
  new Map(rows.flatMap((p) => p.variants.map((v) => [v.id, { key: stockKey(p.slug, variantName(v)), left: v.left }] as const)));

const put = <T extends { code: string }>(list: T[], next: T[]) => [...list.filter((old) => !next.some((n) => n.code === old.code)), ...next];

/** Website nối server thật. Giao tiếp giống server giả trong `src/mocks` nên các màn không phải biết đang dùng bên nào. */
export function createLiveShop(api: Pick<Api, 'send' | 'url'>, stores: ShopStores, start: Snapshot | null = null) {
  const { shop, customers, session, bookings, token, opened, slots } = stores;
  let keys = keysOf(start?.products ?? []);
  /** Mạng rớt rồi bấm đặt lại đúng đơn đó thì dùng lại mã yêu cầu, server không tạo hai đơn. */
  let placing: { text: string; requestId: string } | null = null;
  const photoUrl = (id: string) => api.url(`${BASE}photos/${id}`);

  function forget() {
    token.set('');
    session.set('');
    customers.set([]);
    bookings.set([]);
    opened.set({});
    shop.set({ ...shop.get(), orders: [], returns: [], reviews: [] });
  }
  async function send<T>(method: string, path: string, body?: object): Promise<T> {
    const mine = token.get();
    try {
      return await api.send<T>(method, BASE + path, { body, headers: mine ? { 'X-Customer-Token': mine } : {} });
    } catch (e) {
      if (e instanceof ApiError && e.code === 'SIGNED_OUT' && token.get() === mine) forget();
      throw e;
    }
  }
  /** Việc mà màn tự hiện câu lỗi. */
  const orError = async <T extends object>(work: () => Promise<T>): Promise<T | { error: string }> => {
    try {
      return await work();
    } catch (e) {
      return { error: reasonOf(e) };
    }
  };

  const owner = () => session.get() || undefined;
  function keepOrder(row: ServerOrder, mine = owner()) {
    const order = toOrder(row, mine);
    shop.set({ ...shop.get(), orders: put(shop.get().orders, [order]) });
    return order;
  }
  function keepTickets(rows: ServerTicket[]) {
    const tickets = rows.map((row) => toTicket(row, photoUrl));
    shop.set({ ...shop.get(), returns: put(shop.get().returns, tickets).sort((a, b) => a.createdAt.localeCompare(b.createdAt)) });
    return tickets;
  }
  const phoneOf = (order: string) => opened.get()[order];
  const phoneOfTicket = (code: string) => phoneOf(shop.get().returns.find((t) => t.code === code)?.order ?? '');

  async function lookup(code: string, phone?: string) {
    const found = await send<{ order: ServerOrder; returns: ServerTicket[] }>('POST', 'orders/lookup', { code, phone });
    keepTickets(found.returns);
    return keepOrder(found.order);
  }
  async function stock() {
    const left = await send<Record<string, number>>('GET', 'stock');
    const taken = Object.fromEntries([...keys].map(([id, { key, left: atStart }]) => [key, atStart - (left[id] ?? 0)]));
    shop.set({ ...shop.get(), taken });
  }
  /** Tồn kho chỉ để hiện cho đúng hơn, server vẫn kiểm lại lúc đặt. */
  const refreshStock = () => void stock().catch(() => {});

  async function loadMe() {
    const me = await send<Me>('GET', 'me');
    const { email } = me.profile;
    customers.set([toCustomer(me.profile)]);
    session.set(email);
    bookings.set(me.bookings.map((b) => toBooking(b, email)));
    shop.set({ ...shop.get(), orders: put(shop.get().orders, me.orders.map((o) => toOrder(o, email))) });
    keepTickets(me.returns);
  }
  async function enter(work: Promise<{ token: string }>) {
    token.set((await work).token);
    await loadMe();
  }
  async function withCode(work: () => Promise<unknown>): Promise<CodeResult> {
    try {
      await work();
      return { ok: true };
    } catch (e) {
      if (e instanceof ApiError && e.code === 'CODE_WRONG') return { ok: false, reason: 'wrong', left: Number(e.body.left) };
      if (e instanceof ApiError && e.code === 'CODE_EXPIRED') return { ok: false, reason: 'expired' };
      throw e;
    }
  }
  const loadSlots = async (store: string) => {
    const days = await send<Record<string, string[]>>('GET', `stores/${store}/slots`);
    slots.set({ ...slots.get(), [store]: Object.fromEntries(Object.entries(days).map(([day, times]) => [day, times.map((t) => t.slice(0, 5))])) });
  };
  const keepBooking = (row: ServerBooking) => {
    const booking = toBooking(row, owner());
    if (booking.owner) bookings.set([...bookings.get().filter((b) => b.id !== booking.id), booking]);
    void loadSlots(booking.store).catch(() => {});
    return { booking };
  };

  const shopService: ShopService = {
    checkPromo: (code) => orError(async () => ({ promo: toPromo(await send<ServerPromo>('POST', 'promos/check', { code: code.trim() })) })),

    async placeOrder({ lines, codes, payment, receiver, total }) {
      const body = { lines, codes, payment: payment.toUpperCase(), receiver, total };
      const text = JSON.stringify(body);
      if (placing?.text !== text) placing = { text, requestId: crypto.randomUUID() };
      try {
        const order = keepOrder(await send<ServerOrder>('POST', 'orders', { ...body, requestId: placing.requestId }));
        placing = null;
        refreshStock();
        return { order };
      } catch (e) {
        if (e instanceof ApiError && e.code === 'SOLD_OUT') {
          await stock().catch(() => {});
          return { soldOut: { slug: String(e.body.slug), variant: String(e.body.variant ?? ''), qty: Number(e.body.left ?? 0) } };
        }
        return { error: reasonOf(e), ...(e instanceof ApiError && e.code === 'PRICE_CHANGED' && { changed: true as const }) };
      }
    },
    confirmTransfer: (code) => lookup(code, phoneOf(code)),
    async findOrder(code, phone) {
      try {
        return await lookup(code, phone);
      } catch (e) {
        if (e instanceof ApiError && e.code === 'ORDER_NOT_FOUND') return null;
        throw e;
      }
    },
    async cancelOrder(code, reason) {
      try {
        const order = keepOrder(await send<ServerOrder>('POST', `orders/${code}/cancel`, { phone: phoneOf(code), reason }));
        refreshStock();
        return order;
      } catch (e) {
        // Đơn vừa đổi trạng thái thì lấy lại đơn để khách thấy vì sao không hủy được.
        if (e instanceof ApiError && e.code === 'ORDER_CHANGED') return lookup(code, phoneOf(code));
        throw e;
      }
    },
    sendReturn: ({ order, kind, reason, items, photos, way, bank }) =>
      orError(async () => {
        const row = await send<ServerTicket>('POST', 'returns', {
          phone: phoneOf(order), order, kind: kind.toUpperCase(), reason: REASONS[reason], items, photos, way: way.toUpperCase(),
          ...(bank && !Object.keys(checkBank(bank)).length && { bank: { name: bank.bank, account: bank.account.replace(/\D/g, ''), owner: bank.owner.trim() } }),
        });
        refreshStock();
        return { ticket: keepTickets([row])[0] };
      }),
    async cancelReturn(code) {
      const ticket = keepTickets([await send<ServerTicket>('POST', `returns/${code}/cancel`, { phone: phoneOfTicket(code) })])[0];
      refreshStock();
      return ticket;
    },
    addReturnPhotos: async (code, photos) => keepTickets([await send<ServerTicket>('POST', `returns/${code}/photos`, { phone: phoneOfTicket(code), photos })])[0],
    changeBank: async (code, { bank, owner: name, account }) =>
      keepTickets([await send<ServerTicket>('PUT', `returns/${code}/bank`, { phone: phoneOfTicket(code), bank: { name: bank, account: account.replace(/\D/g, ''), owner: name.trim() } })])[0],
    async sendReviews(code, name, drafts) {
      const { sent } = await send<{ sent: number }>('POST', `orders/${code}/reviews`, { phone: phoneOf(code), name, reviews: drafts });
      const { orders, reviews } = shop.get();
      const order = orders.find((o) => o.code === code);
      if (order) {
        const date = new Date().toLocaleDateString('en-GB');
        const added = drafts.map(({ line, stars, text, photos }) => ({ order: code, slug: order.items[line].slug, variant: order.items[line].variant, name, stars, text: text.trim(), photos, date }));
        const items = order.items.map((item, i) => (drafts.some((d) => d.line === i) ? { ...item, reviewed: true } : item));
        shop.set({ ...shop.get(), orders: orders.map((o) => (o === order ? { ...o, items } : o)), reviews: [...added, ...reviews] });
      }
      return sent;
    },
    notifyWhenBack: (input) => send('POST', 'restock', input),
    sendMessage: (input) => send('POST', 'messages', input),
  };

  const customerService: CustomerService = {
    async signIn(email, password) {
      try {
        await enter(send('POST', 'auth/sign-in', { email, password }));
        return { ok: true };
      } catch (e) {
        if (!(e instanceof ApiError && e.code === 'LOGIN_WRONG')) throw e;
        return { ok: false, ...(e.body.until ? { until: new Date(String(e.body.until)) } : {}) };
      }
    },
    async startSignUp(input) {
      try {
        return { expiresAt: new Date((await send<{ expiresAt: string }>('POST', 'auth/sign-up', input)).expiresAt) };
      } catch (e) {
        if (e instanceof ApiError && e.code === 'EMAIL_TAKEN') return { taken: true };
        throw e;
      }
    },
    finishSignUp: (email, code) => withCode(() => enter(send('POST', 'auth/sign-up/confirm', { email, code }))),
    requestCode: async (email) => ({ expiresAt: new Date((await send<{ expiresAt: string }>('POST', 'auth/code', { email })).expiresAt) }),
    checkCode: (email, code) => withCode(() => send('POST', 'auth/code/check', { email, code })),
    resetPassword: (email, code, password) => withCode(() => enter(send('POST', 'auth/reset', { email, code, password }))),
    async save(_, change) {
      const addresses = change.addresses?.map(({ id: _id, ...address }: Address) => address);
      customers.set([toCustomer(await send<ServerProfile>('PUT', 'me', { ...change, ...(addresses && { addresses }) }))]);
    },
    async remove() {
      await send('DELETE', 'me');
      forget();
    },
  };

  const bookingService: BookingService = {
    book: ({ store, kind, date, time, name, phone, note }) =>
      orError(async () => keepBooking(await send<ServerBooking>('POST', 'bookings', { store, kind: kind.toUpperCase(), date, time, name, phone, note }))),
    move: (id, date, time) => orError(async () => keepBooking(await send<ServerBooking>('POST', `bookings/${id}/move`, { date, time }))),
    cancel: (id) => orError(async () => keepBooking(await send<ServerBooking>('POST', `bookings/${id}/cancel`))),
  };

  return {
    shopService,
    customerService,
    bookingService,
    loadSlots,
    refreshStock,
    /** Hàng và cài đặt mới nhất. */
    async loadShelf() {
      const [site, products] = await Promise.all([send<ServerSite>('GET', 'site'), send<ServerProduct[]>('GET', 'products')]);
      keys = keysOf(products);
      shop.set({ ...shop.get(), taken: {}, reviews: [] });
      return { site, products };
    },
    /** Tài khoản và các đơn đang mở trong thẻ này. Phiên hết hạn hoặc đơn sai thì bỏ qua. */
    async loadCustomer() {
      if (token.get()) {
        await loadMe().catch((e) => {
          if (!(e instanceof ApiError && e.code === 'SIGNED_OUT')) throw e;
        });
      }
      const known = shop.get().orders.map((o) => o.code);
      const waiting = Object.entries(opened.get()).filter(([code]) => !known.includes(code)).slice(-5);
      await Promise.all(waiting.map(([code, phone]) => lookup(code, phone).catch(() => null)));
    },
    signOut() {
      const mine = token.get();
      forget();
      if (mine) void api.send('POST', `${BASE}auth/sign-out`, { headers: { 'X-Customer-Token': mine } }).catch(() => {});
    },
  };
}
export type LiveShop = ReturnType<typeof createLiveShop>;

/** Hai bản khác nhau ngoài số còn thì mới cần dựng lại màn. */
export const sameShelf = (a: Snapshot | null, b: Snapshot) => {
  const text = (s: Snapshot | null) => JSON.stringify(s && [s.site, s.products.map((p) => ({ ...p, variants: p.variants.map(({ left: _, ...v }) => v) }))]);
  return text(a) === text(b);
};
export const shelfFrom = ({ site, products }: Snapshot, api: Pick<Api, 'url'>) => shelfOf(site, products, (id) => api.url(`${BASE}photos/${id}`));
