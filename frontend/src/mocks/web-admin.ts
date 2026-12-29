import { variantOf } from '../features/shop/rules.ts';
import { DEFAULT_HOME, type Industry } from '../features/shop/shelf.ts';
import type { Order, OrderItem, Product, ReturnTicket } from '../features/shop/types.ts';
import type { Board, Item, OrderStatus, Reads, Ticket, TicketStatus, WebAdmin, WebOrder } from '../features/web-admin/types.ts';
import { sampleOrders, sampleReturns } from './shop-orders.ts';
import { PRODUCTS } from './shop.ts';

/** DỮ LIỆU GIẢ cho các trang quản trị website, chỉ dùng khi chạy thử không có server. Mở lại trang là về như cũ. */
const INDUSTRY: Record<Product['department'], Industry> = { fashion: 'FASHION', accessories: 'ACCESSORY', beauty: 'COSMETIC' };
const REASONS = { fit: 'NOT_FIT', mind: 'CHANGE_MIND', defect: 'DEFECT', wrong: 'WRONG_ITEM' } as const;
const STATUSES: Record<ReturnTicket['status'], TicketStatus> = {
  pending: 'PENDING', info: 'NEED_INFO', waiting: 'AWAITING_GOODS', checking: 'INSPECTING', paying: 'AWAITING_REFUND', done: 'DONE', rejected: 'REJECTED', cancelled: 'CANCELLED',
};

const itemOf = (code: string) => (item: OrderItem, i: number): Item => ({
  id: `${code}-${i}`, variantId: `${item.slug}|${item.variant}`, slug: item.slug, variant: item.variant, name: item.name, sku: '', qty: item.qty, price: item.price, paid: item.price * item.qty,
});
const upper = (status: string) => status.toUpperCase() as OrderStatus;

const orderOf = (o: Order): WebOrder => ({
  id: o.code, code: o.code, createdAt: o.createdAt, payment: o.payment === 'cod' ? 'COD' : 'TRANSFER', status: upper(o.status), paidAt: o.paidAt ?? null,
  cancelReason: o.cancelReason ?? null, carrier: o.carrier ?? null, receiver: o.receiver, email: null, items: o.items.map(itemOf(o.code)), codes: o.codes,
  subtotal: o.subtotal, discount: o.discount, shipping: o.shipping, total: o.total, restockedAt: null, refundDue: false, refundedAt: null, refundReference: null,
  events: [{ status: 'NEW', at: o.createdAt, note: null }, ...Object.entries(o.times).map(([status, at]) => ({ status: upper(status), at, note: null }))],
});
const ticketOf = (t: ReturnTicket): Ticket => ({
  id: t.code, code: t.code, kind: t.kind === 'refund' ? 'REFUND' : 'EXCHANGE', order: t.order, createdAt: t.createdAt, status: STATUSES[t.status], reason: REASONS[t.reason],
  items: t.items.map((item, i) => ({
    ...itemOf(t.code)(item, i), line: item.line, refund: t.kind === 'refund' ? item.price * item.qty : 0, to: item.to ? itemOf(`${t.code}-to`)(item.to, i) : null, destination: null,
  })),
  photos: t.photos, way: t.way === 'store' ? 'STORE' : 'CARRIER', amount: t.amount, bank: t.bank ? { name: t.bank.name, account: `001100${t.bank.last4}`, owner: t.bank.owner } : null,
  bankWrong: false, note: t.note ?? null, reference: t.transaction ?? null, customer: 'Mai Lan', phone: '0934000512', orderCompletedAt: null,
  events: [{ status: 'PENDING', at: t.createdAt, note: null }, ...Object.entries(t.times).map(([status, at]) => ({ status: STATUSES[status as ReturnTicket['status']], at, note: null }))],
});

const SEATS = [2, 2, 1, 1, 1, 1, 2, 2];
const HOURS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '18:00', '19:00'];

export function createMockWebAdmin(delay = 0, clock = () => new Date()): WebAdmin {
  const now = clock();
  const at = (days: number) => new Date(now.getTime() + days * 86_400_000);
  const day = (days: number) => at(days + 7 / 24).toISOString().slice(0, 10);
  const wait = async () => void (await new Promise((done) => setTimeout(done, delay)));
  let made = 0;
  const fresh = () => `moi-${++made}`;

  const orders = sampleOrders(now).map(orderOf);
  const tickets = sampleReturns(now).map(ticketOf);
  const boards = new Map<string, Board>();
  const boardOf = (store: string) => {
    const known = boards.get(store);
    if (known) return known;
    const board: Board = {
      bookings: [
        { id: `${store}-1`, kind: 'SKIN', date: day(0), time: '14:00', name: 'Mai Lan', phone: '0934000512', note: 'Da hay đỏ khi đổi kem dưỡng', status: 'BOOKED', assigneeId: null, assigneeName: null },
        { id: `${store}-2`, kind: 'STYLING', date: day(1), time: '10:00', name: 'Khách Mẫu', phone: '0912345678', note: null, status: 'BOOKED', assigneeId: 'u3', assigneeName: 'Phạm Thảo Vy' },
      ],
      seats: HOURS.map((time, i) => ({ time, seats: SEATS[i] })),
      blocks: [],
    };
    boards.set(store, board);
    return board;
  };
  const data: Omit<Reads, 'orders' | 'tickets' | 'board'> = {
    products: PRODUCTS.map((p) => ({
      id: p.slug, name: p.name, webName: null, slug: p.slug, category: p.kind, industry: INDUSTRY[p.department], price: p.price, was: p.was ?? null,
      available: Object.values(p.stock).reduce((sum, n) => sum + n, 0), online: true, isNew: !!p.isNew, reviewsOn: !p.reviewsOff, hidden: false, description: p.description,
      details: { art: p.art, kind: p.kind, tint: p.tint, specs: p.specs }, photos: [],
    })),
    reviews: PRODUCTS.slice(0, 6).flatMap((p) =>
      p.reviews.slice(0, 3).map((r, i) => ({
        id: `${p.slug}-${i}`, product: p.name, variant: r.variant, author: r.name, orderCode: null, stars: r.stars, text: r.text, photos: [],
        createdAt: new Date(`${r.date.split('/').reverse().join('-')}T10:00:00+07:00`).toISOString(), reply: r.reply ?? null, hiddenReason: null,
      })),
    ),
    people: [{ id: 'u2', name: 'Ngô Thanh Tùng' }, { id: 'u3', name: 'Phạm Thảo Vy' }],
    promos: [
      { id: 'p1', code: 'BLOOM50', kind: 'DISCOUNT', percent: null, amount: 50_000, minOrder: 500_000, industries: [], startsAt: at(-20).toISOString(), endsAt: at(10).toISOString(), maxUses: null, used: 12, active: true },
      { id: 'p2', code: 'FREESHIP', kind: 'FREESHIP', percent: null, amount: null, minOrder: 300_000, industries: [], startsAt: at(-20).toISOString(), endsAt: at(10).toISOString(), maxUses: null, used: 31, active: true },
    ],
    settings: {
      rules: { capitalFee: 20_000, otherFee: 35_000, freeFrom: 500_000, nationwide: true, cod: true, transfer: true, replyHours: 24, reopenAt: null }, refundDays: 7, exchangeDays: 7,
    },
    home: DEFAULT_HOME,
  };
  const read = <K extends keyof typeof data>(key: K) => async () => {
    await wait();
    return structuredClone(data[key]);
  };
  const change = async <T extends { id: string }>(list: T[], id: string, next: Partial<T>) => {
    await wait();
    Object.assign(list.find((one) => one.id === id)!, next);
  };
  const step = async (one: WebOrder | Ticket, status: string, note: string | null = null) => {
    await wait();
    one.events.push({ status, at: clock().toISOString(), note });
  };

  return {
    async orders() {
      await wait();
      const available = Object.fromEntries(PRODUCTS.flatMap((p) => Object.entries(p.stock).map(([variant, n]) => [`${p.slug}|${variantOf(variant)}`, n])));
      return { orders: structuredClone(orders), available };
    },
    async tickets() {
      await wait();
      return structuredClone(tickets);
    },
    products: read('products'), reviews: read('reviews'), people: read('people'), promos: read('promos'), settings: read('settings'), home: read('home'),
    async board(store) {
      await wait();
      return structuredClone(boardOf(store));
    },
    async orderStep(id, name, body) {
      const order = orders.find((o) => o.id === id)!;
      const typed = (body ?? {}) as Partial<Record<string, string>>;
      const time = clock().toISOString();
      const next: Record<string, OrderStatus | undefined> = { paid: 'PACKING', pack: 'PACKING', ship: 'SHIPPING', complete: 'COMPLETED', fail: 'RETURNED', cancel: 'CANCELLED' };
      if (name === 'paid') order.paidAt = time;
      if (name === 'ship') order.carrier = { name: typed.carrier!, code: typed.trackingNo! };
      if (name === 'restock') order.restockedAt = time;
      if (name === 'cancel') Object.assign(order, { cancelReason: typed.reason, refundDue: !!order.paidAt });
      if (name === 'refund') Object.assign(order, { refundDue: false, refundedAt: time, refundReference: typed.reference });
      order.status = next[name] ?? order.status;
      await step(order, next[name] ?? (name === 'refund' ? 'REFUNDED' : 'RESTOCKED'), typed.reason ?? null);
    },
    async ticketStep(id, name, body) {
      const ticket = tickets.find((t) => t.id === id)!;
      const typed = (body ?? {}) as { text?: string; note?: string; reference?: string; asDescribed?: boolean };
      if (name === 'bank-wrong') {
        ticket.bankWrong = true;
        return step(ticket, 'BANK_WRONG');
      }
      const next: Record<string, TicketStatus> = {
        ask: 'NEED_INFO', reject: 'REJECTED', approve: 'AWAITING_GOODS', receive: 'INSPECTING', refund: 'DONE',
        inspect: typed.asDescribed ? (ticket.amount > 0 ? 'AWAITING_REFUND' : 'DONE') : 'REJECTED',
      };
      Object.assign(ticket, { status: next[name], note: typed.text ?? typed.note ?? ticket.note, reference: typed.reference ?? null });
      await step(ticket, next[name], typed.text ?? typed.note ?? null);
    },
    saveProduct: (id, input) => change(data.products, id, input),
    hideProduct: (id) => change(data.products, id, { online: false }),
    reply: (id, reply) => change(data.reviews, id, { reply }),
    hideReview: (id, hiddenReason) => change(data.reviews, id, { hiddenReason }),
    showReview: (id) => change(data.reviews, id, { hiddenReason: null }),
    assign: (id, person) => change([...boards.values()].flatMap((b) => b.bookings), id, { assigneeId: person?.id ?? null, assigneeName: person?.name ?? null }),
    noShow: (id) => change([...boards.values()].flatMap((b) => b.bookings), id, { status: 'NO_SHOW' }),
    async setSeats(store, seats) {
      await wait();
      boardOf(store).seats = seats;
    },
    async block(store, input) {
      await wait();
      boardOf(store).blocks.push({ ...input, id: fresh() });
    },
    async unblock(id) {
      await wait();
      for (const board of boards.values()) board.blocks = board.blocks.filter((b) => b.id !== id);
    },
    async savePromo(input, id) {
      await wait();
      if (id) Object.assign(data.promos.find((p) => p.id === id)!, input);
      else data.promos.unshift({ ...input, id: fresh(), used: 0, active: true });
    },
    setPromoActive: (id, active) => change(data.promos, id, { active }),
    async saveSettings(rules) {
      await wait();
      data.settings.rules = rules;
    },
    async saveHome(home) {
      await wait();
      data.home = home;
    },
    photoUrl: (photo) => photo,
  };
}
