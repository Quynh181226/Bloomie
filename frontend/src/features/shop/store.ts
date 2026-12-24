import { useSyncExternalStore } from 'react';

import { createSaved, type Saved } from '@/lib/saved';
import { PRODUCTS } from '@/mocks/shop';
import { createMockShop, EMPTY_SHOP } from '@/mocks/shop-service';

import { addLine, checkLines } from './rules';
import type { CartLine, Order, Product, Promo, ShopService, ShopState } from './types';

const box = () => (typeof window === 'undefined' ? null : window.localStorage);

const cart = createSaved<CartLine[]>('bloomie.cart', [], box);
const favorites = createSaved<string[]>('bloomie.favorites', [], box);
const promos = createSaved<Promo[]>('bloomie.promos', [], box);
const mockShop = createSaved<ShopState>('bloomie.mock-shop', EMPTY_SHOP, box);
/** Món vừa thêm, có giá trị thì ngăn giỏ hàng đang mở. Không lưu lại. */
const justAdded = createSaved<CartLine | null>('', null, () => null);

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  const shared: Record<string, Saved<never>> = {
    'bloomie.cart': cart as never,
    'bloomie.favorites': favorites as never,
    'bloomie.promos': promos as never,
    'bloomie.mock-shop': mockShop as never,
  };
  window.addEventListener('storage', ({ key }) => key && shared[key]?.reload());
}

const useSaved = <T,>(saved: Saved<T>) => useSyncExternalStore(saved.subscribe, saved.get, saved.initial);

const never = () => () => {};
/** HTML tĩnh chưa biết giỏ hàng và phần sau dấu ? của địa chỉ. Trang nào cần thì chờ tới khi trình duyệt chạy. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);

/** Chưa có API đơn hàng cho website nên đang dùng server giả. Có API (nhóm WEB) thì đổi ở đây. */
export const shopService: ShopService = createMockShop(mockShop, 500);

export { PRODUCTS };
export const findProduct = (slug: string): Product | undefined => PRODUCTS.find((p) => p.slug === slug);
export const findProducts = (slugs: string[]) => slugs.flatMap((slug) => findProduct(slug) ?? []);

export const useTaken = () => useSaved(mockShop).taken;
export const useOrder = (code?: string): Order | undefined => useSaved(mockShop).orders.find((o) => o.code === code);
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
export const refillCart = (order: Order) =>
  changeCart((lines) => order.items.reduce((all, { slug, variant, qty }) => addLine(all, { slug, variant, qty }), lines));

export const useFavorite = (slug: string) => useSaved(favorites).includes(slug);
export const toggleFavorite = (slug: string) => {
  const now = favorites.get();
  favorites.set(now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug]);
};
