import { plain } from '../products/rules.ts';
import type { Cart, CartLine, Discount, Draft, HeldOrder, Lot, SaleItem } from './types.ts';

/** Mỗi máy giữ tối đa 5 đơn chờ (BR-43). */
export const MAX_HELD = 5;

export const emptyCart = (advisorId: string): Cart => ({
  requestId: crypto.randomUUID(),
  lines: [],
  discount: null,
  advisorId,
  approval: null,
  heldId: null,
});

/** "Trắng / M" hoặc "50 ml" */
export const optionOf = ({ color, size, volume }: SaleItem) => [color, size, volume].filter(Boolean).join(' / ');

const find = (items: SaleItem[], id: string) => items.find((i) => i.id === id);

/** Quét lại món đã có thì tăng số lượng (US-POS-01 AC1). */
export function addItem(cart: Cart, itemId: string): Cart {
  const line = cart.lines.find((l) => l.itemId === itemId);
  if (line) return setQuantity(cart, itemId, line.quantity + 1);
  return { ...cart, lines: [...cart.lines, { itemId, quantity: 1, discount: null }] };
}

export function setQuantity(cart: Cart, itemId: string, quantity: number): Cart {
  const lines = quantity < 1 ? cart.lines.filter((l) => l.itemId !== itemId) : cart.lines.map((l) => (l.itemId === itemId ? { ...l, quantity } : l));
  return { ...cart, lines, discount: lines.length ? cart.discount : null };
}

export const setLineDiscount = (cart: Cart, itemId: string, discount: Discount | null): Cart => ({
  ...cart,
  lines: cart.lines.map((l) => (l.itemId === itemId ? { ...l, discount } : l)),
});

// ───── Tìm và quét ─────

export function searchSale(items: SaleItem[], text: string) {
  const wanted = plain(text);
  if (!wanted) return [];
  return items.filter((i) => [`${i.product} ${optionOf(i)}`, i.sku, i.barcode].some((part) => plain(part).includes(wanted)));
}

/** Món để thêm khi bấm Enter: khớp đúng mã vạch hoặc SKU, hoặc tìm chỉ ra một món. Máy quét gõ xong mã thì tự bấm Enter. */
export function onlyItem(items: SaleItem[], text: string) {
  const code = text.trim().toLowerCase();
  const exact = items.find((i) => i.barcode === code || i.sku.toLowerCase() === code);
  if (exact) return exact;
  const found = searchSale(items, text);
  return found.length === 1 ? found[0] : null;
}

export type ProductCard = {
  id: string;
  name: string;
  category: string;
  industry: SaleItem['industry'];
  /** "3 size · 2 màu" */
  options: string;
  price: number;
  /** Các biến thể khác giá nhau. */
  mixedPrice: boolean;
  available: number;
  items: SaleItem[];
};

export function groupProducts(items: SaleItem[]): ProductCard[] {
  const groups = new Map<string, SaleItem[]>();
  for (const item of items) groups.set(item.productId, [...(groups.get(item.productId) ?? []), item]);
  return [...groups].map(([id, own]) => {
    const { product, category, industry } = own[0];
    const price = Math.min(...own.map((i) => i.price));
    return {
      id, name: product, category, industry, price, items: own,
      options: optionsOf(own),
      mixedPrice: own.some((i) => i.price !== price),
      available: own.reduce((sum, i) => sum + i.available, 0),
    };
  });
}

/** Các mức khác nhau của size, màu hoặc dung tích. */
export const choicesOf = (items: SaleItem[], part: 'size' | 'color' | 'volume') =>
  [...new Set(items.map((i) => i[part]).filter((v): v is string => !!v))];

function optionsOf(items: SaleItem[]) {
  if (items.length === 1) return optionOf(items[0]);
  const count = (part: 'size' | 'color' | 'volume', name: string) => {
    const n = choicesOf(items, part).length;
    return n ? [`${n} ${name}`] : [];
  };
  return [...count('size', 'size'), ...count('color', 'màu'), ...count('volume', 'dung tích')].join(' · ');
}

// ───── Tồn ─────

const heldLine = (held: HeldOrder | null, itemId: string) => held?.lines.find((l) => l.variantId === itemId);
export const heldCount = (held: HeldOrder | null, itemId: string) => heldLine(held, itemId)?.quantity ?? 0;

/** Còn 0 thì không cho vào giỏ. `held` là số đơn này đang giữ sẵn. */
export const addProblem = (item: SaleItem, held: number) =>
  item.available + held > 0 ? null : `${[item.product, optionOf(item)].filter(Boolean).join(' · ')} đã hết hàng để bán.`;

/** Các món vượt số còn bán được (BR-06). Hàng đơn chờ đang giữ tính cho chính nó. */
export const overStock = (cart: Cart, items: SaleItem[], held: HeldOrder | null) =>
  cart.lines.flatMap(({ itemId, quantity }) => {
    const left = (find(items, itemId)?.available ?? 0) + heldCount(held, itemId);
    return quantity > left ? [{ itemId, left }] : [];
  });

/** Lấy hàng từ lô nào, lô hết hạn trước đi trước (BR-03). */
export function lotsOf(item: SaleItem, quantity: number, held: HeldOrder | null) {
  const all = new Map<string, Lot>();
  for (const lot of [...(heldLine(held, item.id)?.lots ?? []), ...item.lots]) {
    all.set(lot.lotNo, { ...lot, available: lot.available + (all.get(lot.lotNo)?.available ?? 0) });
  }
  let need = quantity;
  return [...all.values()]
    .sort((a, b) => a.expiry.localeCompare(b.expiry) || a.lotNo.localeCompare(b.lotNo))
    .flatMap(({ lotNo, expiry, available }) => {
      const taken = Math.min(need, available);
      need -= taken;
      return taken > 0 ? [{ lotNo, expiry, quantity: taken }] : [];
    });
}

// ───── Tiền ─────

/** Tiền giảm của `amount`. Theo % thì bỏ phần lẻ dưới 1đ, để giảm đúng 10% không thành quá 10%. */
export const discountOf = (discount: Discount | null, amount: number) =>
  !discount ? 0 : Math.min(amount, discount.kind === 'percent' ? Math.floor((amount * discount.value) / 100) : discount.value);

export const lineAmount = (line: CartLine, items: SaleItem[]) => (find(items, line.itemId)?.price ?? 0) * line.quantity;

export function totals(cart: Cart, items: SaleItem[]) {
  let subtotal = 0;
  let lineDiscounts = 0;
  for (const line of cart.lines) {
    const amount = lineAmount(line, items);
    subtotal += amount;
    lineDiscounts += discountOf(line.discount, amount);
  }
  const orderDiscount = discountOf(cart.discount, subtotal - lineDiscounts);
  const discount = lineDiscounts + orderDiscount;
  return { subtotal, lineDiscounts, orderDiscount, discount, total: subtotal - discount };
}

/** Tổng giảm trên ngưỡng thì cần Quản lý. Đúng bằng ngưỡng thì chưa (BR-08). */
export function needsApproval(cart: Cart, items: SaleItem[], limitPct: number) {
  const { discount, subtotal } = totals(cart, items);
  return discount * 100 > subtotal * limitPct;
}

function linesOf(cart: Cart, items: SaleItem[]): Draft['lines'] {
  return cart.lines.map((line) => ({
    variantId: line.itemId,
    quantity: line.quantity,
    unitPrice: find(items, line.itemId)?.price ?? 0,
    lineDiscount: discountOf(line.discount, lineAmount(line, items)),
  }));
}

/** Dấu của giỏ và mức giảm. Đổi món, số lượng, giá hay tiền giảm thì dấu khác. */
const markOf = (cart: Cart, items: SaleItem[]) =>
  [...linesOf(cart, items).map((l) => Object.values(l).join(':')).sort(), totals(cart, items).orderDiscount].join('|');

export const approved = (cart: Cart, id: string, items: SaleItem[]): Cart => ({ ...cart, approval: { id, mark: markOf(cart, items) } });

export const isApproved = (cart: Cart, items: SaleItem[]) => cart.approval?.mark === markOf(cart, items);

export const toDraft = (cart: Cart, items: SaleItem[]): Draft => ({
  requestId: cart.requestId,
  lines: linesOf(cart, items),
  orderDiscount: totals(cart, items).orderDiscount,
  salesEmployeeId: cart.advisorId,
  approvalId: isApproved(cart, items) ? cart.approval!.id : null,
});

/** Mở lại đơn chờ theo giá bây giờ. Giảm theo % lúc lưu đã thành số tiền. */
export function fromHeld(held: HeldOrder, items: SaleItem[]): { cart: Cart; missing: number } {
  const money = (value: number): Discount | null => (value > 0 ? { kind: 'money', value } : null);
  const lines = held.lines
    .filter((l) => find(items, l.variantId))
    .map((l) => ({ itemId: l.variantId, quantity: l.quantity, discount: money(l.lineDiscount) }));
  const cart: Cart = { ...emptyCart(held.salesEmployeeId), lines, discount: money(held.orderDiscount), heldId: held.id };
  const same = totals(cart, items).total === held.total && lines.length === held.lines.length;
  return { cart: held.approvalId && same ? approved(cart, held.approvalId, items) : cart, missing: held.lines.length - lines.length };
}

/** "2028-09-01" → "09/2028" */
export const monthOf = (iso: string) => iso.slice(0, 7).split('-').reverse().join('/');

// ───── Phím tắt (T052) ─────

/** Giả định: F3 và F9 theo thói quen của các phần mềm bán hàng, các phím còn lại chọn thêm. */
export const SHORTCUTS = [
  { key: 'F3', does: 'search', label: 'Về ô tìm hàng' },
  { key: 'F4', does: 'held', label: 'Mở danh sách đơn chờ' },
  { key: 'F6', does: 'discount', label: 'Giảm giá cả đơn' },
  { key: 'F8', does: 'advisor', label: 'Đổi người tư vấn' },
  { key: 'F9', does: 'pay', label: 'Thanh toán' },
  { key: 'F10', does: 'hold', label: 'Lưu đơn chờ' },
] as const;
export type Shortcut = (typeof SHORTCUTS)[number]['does'];

export const shortcutOf = (e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'altKey' | 'metaKey'>): Shortcut | null =>
  e.ctrlKey || e.altKey || e.metaKey ? null : (SHORTCUTS.find((s) => s.key === e.key)?.does ?? null);
