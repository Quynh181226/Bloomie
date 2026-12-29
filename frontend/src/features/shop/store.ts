import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';

import { api } from '@/lib/backend';
import { createSaved, type Saved } from '@/lib/saved';
import { PRODUCTS as SAMPLE_PRODUCTS } from '@/mocks/shop';
import { createMockCustomers, SAMPLE_CUSTOMERS, type SavedCustomer } from '@/mocks/shop-accounts';
import { createMockBooking, sampleBookings, takenTimes } from '@/mocks/shop-booking';
import { sampleShop } from '@/mocks/shop-orders';
import { createMockShop, EMPTY_SHOP, PROMOS as SAMPLE_PROMOS } from '@/mocks/shop-service';

import { createLiveShop, sameShelf, shelfFrom, type Snapshot } from './api-service';
import { isUpcoming, SLOTS, startOf } from './booking';
import { addLine, checkLines } from './rules';
import { isActive } from './returns';
import { PRODUCTS, setShelf } from './shelf';
import packed from './snapshot.json';
import type { Booking, BookingService, CartLine, Customer, CustomerService, Order, Product, Promo, ReturnTicket, ShopService, ShopState, StoreBill } from './types';

const box = () => (typeof window === 'undefined' ? null : window.localStorage);
const tabBox = () => (typeof window === 'undefined' ? null : window.sessionStorage);
/** Nối server thì đơn, tài khoản, lịch hẹn chỉ giữ trong bộ nhớ, tải lại trang là hỏi server lại. */
const mockBox = api ? () => null : box;
/** Hàng lấy từ server lúc đóng gói, để trang HTML có sẵn nội dung. */
const snapshot = api && packed.site ? (packed as unknown as Snapshot) : null;
if (!api) setShelf({ products: SAMPLE_PRODUCTS, promos: SAMPLE_PROMOS });
else if (snapshot) setShelf(shelfFrom(snapshot, api));

const cart = createSaved<CartLine[]>('bloomie.cart', [], box);
/** Yêu thích của khách chưa đăng nhập. Đăng nhập rồi thì nằm trong tài khoản. */
const favorites = createSaved<string[]>('bloomie.favorites', [], box);
const promos = createSaved<Promo[]>('bloomie.promos', [], box);
const SHOP_KEY = 'bloomie.mock-shop-3';
const mockShop = createSaved<ShopState>(SHOP_KEY, api ? EMPTY_SHOP : sampleShop(new Date()), mockBox);
const accounts = createSaved<SavedCustomer[]>('bloomie.mock-customers', api ? [] : SAMPLE_CUSTOMERS, mockBox);
const bookings = createSaved<Booking[]>('bloomie.mock-bookings', api ? [] : sampleBookings(new Date()), mockBox);
/** Email của khách đang đăng nhập, trống là chưa. Tách khỏi phiên của nhân viên. */
const session = createSaved<string>('bloomie.customer', '', mockBox);
/** Phiên của khách trên server. */
const token = createSaved<string>('bloomie.customer-token', '', box);
/** Đơn vừa đặt hoặc tra cứu đúng: mã → số điện thoại. Đóng thẻ là quên, để máy dùng chung không lộ địa chỉ. */
const opened = createSaved<Record<string, string>>('bloomie.opened-orders-2', {}, tabBox);
/** Giờ hẹn đã hết chỗ do server trả, theo cửa hàng rồi tới ngày. */
const slots = createSaved<Record<string, Record<string, string[]>>>('', {}, () => null);
/** Món vừa thêm, có giá trị thì ngăn giỏ hàng đang mở. Không lưu lại. */
const justAdded = createSaved<CartLine | null>('', null, () => null);

const live = api && createLiveShop(api, { shop: mockShop, customers: accounts, session, bookings, token, opened, slots }, snapshot);

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  const shared: Record<string, Saved<never>> = {
    'bloomie.cart': cart as never,
    'bloomie.favorites': favorites as never,
    'bloomie.promos': promos as never,
  };
  if (!live) Object.assign(shared, { [SHOP_KEY]: mockShop, 'bloomie.mock-customers': accounts, 'bloomie.customer': session, 'bloomie.mock-bookings': bookings });
  window.addEventListener('storage', ({ key }) => {
    if (key) shared[key]?.reload();
    // Thẻ khác vừa đăng nhập hoặc đăng xuất: tải lại để không còn đơn của người trước trên màn.
    if (live && key === 'bloomie.customer-token') window.location.reload();
  });
}

const useSaved = <T,>(saved: Saved<T>) => useSyncExternalStore(saved.subscribe, saved.get, saved.initial);

type Boot = { phase: 'loading' | 'ready' | 'failed'; /** Tăng khi hàng hoặc cài đặt đổi, để dựng lại màn. */ version: number };
const LOADING: Boot = { phase: 'loading', version: 0 };
const boot = createSaved<Boot>('', live ? LOADING : { phase: 'ready', version: 0 }, () => null);
export const useBoot = () => useSyncExternalStore(boot.subscribe, boot.get, () => LOADING);
/** HTML tĩnh chưa biết giỏ hàng, tài khoản và phần sau dấu ? của địa chỉ. Trang nào cần thì chờ tới khi trình duyệt hỏi xong server. */
export const useReady = () => useBoot().phase !== 'loading';

let shown = snapshot;
/** Lấy hàng và cài đặt mới. Khác bản đang hiện thì mới dựng lại màn. */
export async function reloadShelf() {
  if (!live || !api) return;
  const fresh = await live.loadShelf();
  const { phase, version } = boot.get();
  const same = sameShelf(shown, fresh);
  setShelf(shelfFrom(fresh, api));
  shown = fresh;
  if (!same) boot.set({ phase, version: version + 1 });
}
/** Mở website: hỏi server hàng đang bán, khách đang đăng nhập và các đơn đang xem. */
export async function startShop() {
  if (!live) return;
  if (boot.get().phase === 'failed') boot.set({ ...boot.get(), phase: 'loading' });
  try {
    await Promise.all([reloadShelf(), live.loadCustomer()]);
    boot.set({ ...boot.get(), phase: 'ready' });
  } catch {
    boot.set({ ...boot.get(), phase: 'failed' });
  }
}
/** Mở giỏ hoặc sắp đặt hàng thì hỏi lại số còn. */
export const useFreshStock = () => useEffect(() => live?.refreshStock(), []);
/** Nối server thì đơn chờ tiền tự hỏi lại, bản giả thì khách bấm nút. */
export const isLive = !!live;

export const shopService: ShopService = live?.shopService ?? createMockShop(mockShop, 500);

const accountService = live?.customerService ?? createMockCustomers(accounts, session, 500);
/** Đăng nhập xong thì gộp món đã thích lúc chưa đăng nhập vào tài khoản. */
const thenMerge = async <T extends { ok: boolean }>(result: Promise<T>) => {
  const done = await result;
  if (done.ok && session.get() && favorites.get().length) {
    const mine = accounts.get().find((a) => a.email === session.get());
    const saved = [...new Set([...(mine?.favorites ?? []), ...favorites.get()])].slice(0, 200);
    // Chưa gộp được thì để lần sau, khách vẫn vào tài khoản bình thường.
    await accountService.save(session.get(), { favorites: saved }).then(() => favorites.set([]), () => {});
  }
  return done;
};
export const customerService: CustomerService = {
  ...accountService,
  signIn: (email, password) => thenMerge(accountService.signIn(email, password)),
  finishSignUp: (email, code) => thenMerge(accountService.finishSignUp(email, code)),
  resetPassword: (email, code, password) => thenMerge(accountService.resetPassword(email, code, password)),
};

export const bookingService: BookingService = live?.bookingService ?? createMockBooking(bookings, 500);

export function useCustomer(): Customer | null {
  const email = useSaved(session);
  return useSaved(accounts).find((a) => a.email === email) ?? null;
}
/** Giỏ hàng trên máy vẫn giữ. Đơn đã mở trong thẻ thì quên, vì máy có thể dùng chung. */
export function signOut() {
  if (live) return live.signOut();
  session.set('');
  opened.set({});
}

export { BRANDS, FEATURED, PRODUCTS, PROMOS, SITE } from './shelf';
export const findProduct = (slug: string): Product | undefined => PRODUCTS.find((p) => p.slug === slug);
export const findProducts = (slugs: string[]) => slugs.flatMap((slug) => findProduct(slug) ?? []);

export const useTaken = () => useSaved(mockShop).taken;
/** Đơn khách được xem trong thẻ này. Chỉ có mã mà chưa tra cứu thì không trả về. */
export function useOrder(code?: string): Order | undefined {
  const customer = useCustomer();
  const allowed = (code ?? '') in useSaved(opened);
  const order = useSaved(mockShop).orders.find((o) => o.code === code);
  return order && (allowed || isMine(order, customer)) ? order : undefined;
}
/** Chỉ tính đơn gắn với tài khoản. Trùng số điện thoại chưa đủ, vì ai cũng gõ được số của người khác vào hồ sơ. */
const isMine = ({ owner }: { owner?: string }, customer: Customer | null) => !!customer && owner === customer.email;

/** Đơn, hóa đơn cửa hàng và phiếu đổi trả của khách đang đăng nhập, mới nhất đứng đầu. */
export function useMine(): { orders: Order[]; bills: StoreBill[]; returns: ReturnTicket[] } {
  const customer = useCustomer();
  const { orders, bills, returns } = useSaved(mockShop);
  return useMemo(() => {
    const newest = <T extends { createdAt: string }>(list: T[]) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const mine = orders.filter((o) => isMine(o, customer));
    const codes = mine.map((o) => o.code);
    return {
      orders: newest(mine),
      bills: newest(bills.filter((b) => !!customer?.phone && b.phone === customer.phone)),
      returns: newest(returns.filter((t) => codes.includes(t.order))),
    };
  }, [customer, orders, bills, returns]);
}
/** Phiếu đổi trả của một đơn, mới nhất đứng đầu. */
export const useOrderReturns = (order?: string) => {
  const { returns } = useSaved(mockShop);
  return useMemo(() => returns.filter((t) => t.order === order).reverse(), [returns, order]);
};
/** Phiếu theo mã. Nơi gọi phải kiểm khách có được xem đơn gốc không. */
export const useTicket = (code?: string) => useSaved(mockShop).returns.find((t) => t.code === code);

/** Giờ đã hết chỗ ở một cửa hàng, theo ngày. */
export function useTakenTimes(store: string): { state: 'loading' | 'ready' | 'failed'; retry: () => void; taken: (date: string) => string[] } {
  const all = useSaved(bookings);
  const known = useSaved(slots)[store];
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let left = false;
    live?.loadSlots(store).then(() => left || setFailed(false), () => left || setFailed(true));
    return () => {
      left = true;
    };
  }, [store, turn]);
  if (!live) return { state: 'ready', retry: () => {}, taken: (date) => takenTimes(all, store, date) };
  return { state: known ? 'ready' : failed ? 'failed' : 'loading', retry: () => setTurn(turn + 1), taken: (date) => known?.[date] ?? SLOTS };
}
/** Lịch hẹn sắp tới của khách đang đăng nhập, lịch gần nhất đứng đầu. */
export function useMyBookings(): Booking[] {
  const customer = useCustomer();
  const [now] = useState(() => new Date());
  return useSaved(bookings)
    .filter((b) => isUpcoming(b, now) && isMine(b, customer))
    .sort((a, b) => startOf(a).getTime() - startOf(b).getTime());
}

/** Vị trí các món trong đơn đã nhận mà khách chưa đánh giá. Món đã trả lại cửa hàng thì bỏ qua. */
export function useToReview(order?: Order): number[] {
  const { reviews, returns } = useSaved(mockShop);
  if (order?.status !== 'completed') return [];
  const back = returns.filter((t) => t.order === order.code && t.kind === 'refund' && isActive(t)).flatMap((t) => t.items);
  return order.items.flatMap((item, line) => {
    const written = item.reviewed || reviews.some((r) => r.order === order.code && r.slug === item.slug && r.variant === item.variant);
    const kept = item.qty > back.filter((b) => b.line === line).reduce((sum, b) => sum + b.qty, 0);
    return written || !kept ? [] : [line];
  });
}
/** Đánh giá của món, gồm bài khách vừa gửi. */
export function useReviews(product: Product) {
  const { reviews: added } = useSaved(mockShop);
  return useMemo(() => {
    const reviews = [...added.filter((r) => r.slug === product.slug), ...product.reviews];
    const average = reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length;
    return { reviews, rating: reviews.length ? Math.round(average * 10) / 10 : undefined };
  }, [added, product]);
}
/** Cho xem đơn trong thẻ này. */
export const rememberOrder = ({ code, receiver }: Order) => opened.set({ ...opened.get(), [code]: receiver.phone });
export const useCartCount = () => useSaved(cart).reduce((sum, line) => sum + line.qty, 0);
export const usePromos = () => useSaved(promos);
export const setPromos = (next: Promo[]) => promos.set(next);

/** Giỏ hàng kèm thông tin món và số còn. */
export const useCart = () => checkLines(useSaved(cart), PRODUCTS, useTaken());
export const changeCart = (change: (lines: CartLine[]) => CartLine[]) => cart.set(change(cart.get()));

export const useJustAdded = () => useSaved(justAdded);
export const closeCartDrawer = () => justAdded.set(null);
export function addToCart(line: CartLine) {
  changeCart((lines) => addLine(lines, line));
  justAdded.set(line);
}

/** Đặt xong thì giỏ trống và bỏ mã đã dùng. */
export function clearCart() {
  cart.set([]);
  promos.set([]);
}
/** Đưa món của đơn hủy trở lại giỏ để khách đặt lại. */
export const refillCart = (order: Pick<Order, 'items'>) =>
  changeCart((lines) => order.items.reduce((all, { slug, variant, qty }) => addLine(all, { slug, variant, qty }), lines));

export function useFavorites() {
  const saved = useSaved(favorites);
  return useCustomer()?.favorites ?? saved;
}
export const useFavorite = (slug: string) => useFavorites().includes(slug);
export const toggleFavorite = (slug: string) => {
  const flip = (list: string[]) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);
  const email = session.get();
  const mine = accounts.get().find((a) => a.email === email);
  if (!mine) return favorites.set(flip(favorites.get()));
  const keep = (list: string[]) => accounts.set(accounts.get().map((a) => (a.email === email ? { ...a, favorites: list } : a)));
  // Đổi hình trái tim ngay, server không nhận thì trả lại như cũ.
  keep(flip(mine.favorites));
  if (live) live.customerService.save(email, { favorites: flip(mine.favorites) }).catch(() => keep(mine.favorites));
};
