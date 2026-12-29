import type { CartLine, Color, Department, Product, Promo, ShopState } from './types.ts';

/** Phí giao theo khu vực (BR-45). Số tiền là MẪU, chờ chốt với đơn vị giao hàng. Nối server thì lấy theo W-36. */
export const SHIPPING = { capital: 'Hà Nội', capitalFee: 20_000, otherFee: 35_000, freeFrom: 500_000 };

export const variantOf = (color?: string, option?: string) => [color, option].filter(Boolean).join(' / ');

export const priceOf = (product: Pick<Product, 'price' | 'prices'>, variant: string) => product.prices?.[variant] ?? product.price;

export const stockKey = (slug: string, variant: string) => `${slug}|${variant}`;

/** Số khách còn đặt được: tồn lúc đóng gói trang trừ số vừa bán. */
export const availableOf = (product: Product, variant: string, taken: ShopState['taken']) =>
  Math.max(0, (product.stock[variant] ?? 0) - (taken[stockKey(product.slug, variant)] ?? 0));

export const isSoldOut = (product: Product, taken: ShopState['taken']) =>
  Object.keys(product.stock).every((variant) => availableOf(product, variant, taken) === 0);

export const percentOff = ({ price, was }: Pick<Product, 'price' | 'was'>) =>
  was ? Math.round((1 - price / was) * 100) : 0;

const same = (a: CartLine, b: Pick<CartLine, 'slug' | 'variant'>) => a.slug === b.slug && a.variant === b.variant;

/** Thêm vào giỏ. Trùng món và lựa chọn thì cộng số lượng. */
export const addLine = (lines: CartLine[], line: CartLine): CartLine[] =>
  lines.some((l) => same(l, line))
    ? lines.map((l) => (same(l, line) ? { ...l, qty: l.qty + line.qty } : l))
    : [...lines, line];

export const setQty = (lines: CartLine[], line: CartLine, qty: number) =>
  lines.map((l) => (same(l, line) ? { ...l, qty: Math.max(1, qty) } : l));

export const removeLine = (lines: CartLine[], line: Pick<CartLine, 'slug' | 'variant'>) =>
  lines.filter((l) => !same(l, line));

export type CheckedLine = CartLine & { product: Product; left: number; problem: 'soldOut' | 'tooMany' | null };

/** Ghép giỏ với hàng hiện có và đánh dấu món hết hoặc vượt số còn (FR-WEB-04). */
export function checkLines(lines: CartLine[], products: Product[], taken: ShopState['taken']): CheckedLine[] {
  return lines.flatMap((line) => {
    const product = products.find((p) => p.slug === line.slug);
    // Món đã gỡ khỏi website thì bỏ khỏi giỏ.
    if (!product) return [];
    const left = availableOf(product, line.variant, taken);
    return [{ ...line, product, left, problem: left === 0 ? 'soldOut' : line.qty > left ? 'tooMany' : null }];
  });
}

/** Mỗi đơn một mã giảm tiền và một mã freeship (BR-46). Dùng mã cùng loại thì mã mới thay mã cũ. */
export const withPromo = (current: Promo[], next: Promo) => [...current.filter((p) => p.kind !== next.kind), next];

/** Mã giảm tiền có thể đòi đơn tối thiểu. */
export const promoFits = (promo: Promo, subtotal: number) => subtotal >= (promo.min ?? 0);

export type Totals = { subtotal: number; discount: number; shipping: number | null; total: number };

/**
 * Tiền của giỏ hoặc đơn. Món đã hết không tính vào tổng. Chưa biết giao tới đâu thì `shipping` là null.
 * Giả định: mức miễn phí giao tính trên tạm tính, trước khi trừ mã giảm tiền.
 */
export function totalsOf(
  lines: { price: number; qty: number; department?: Department }[],
  promos: Promo[],
  province?: string,
): Totals {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const discount = promos.reduce((sum, promo) => {
    if (promo.kind !== 'money' || !promoFits(promo, subtotal)) return sum;
    const { departments, percent, off } = promo;
    const base = lines.reduce((all, line) => all + (!departments || (line.department && departments.includes(line.department)) ? line.price * line.qty : 0), 0);
    // Giảm theo % thì làm tròn tới 100đ, giống server.
    return sum + Math.min(base, percent ? Math.round((base * percent) / 10_000) * 100 : off);
  }, 0);
  const free = subtotal >= SHIPPING.freeFrom || promos.some((promo) => promo.kind === 'ship' && promoFits(promo, subtotal));
  const fee = province === SHIPPING.capital ? SHIPPING.capitalFee : SHIPPING.otherFee;
  const shipping = free || subtotal === 0 ? 0 : province ? fee : null;
  return { subtotal, discount, shipping, total: subtotal - discount + (shipping ?? 0) };
}

export const payable = (lines: CheckedLine[]) =>
  lines.filter((line) => line.problem !== 'soldOut').map(({ product, variant, qty }) => ({ price: priceOf(product, variant), qty, department: product.department }));

/** Số ngày giao dự kiến theo khu vực, là số MẪU. */
export const deliveryDays = (province: string): [number, number] => (province === SHIPPING.capital ? [1, 2] : [3, 5]);

/**
 * Chia tiền giảm của cả đơn cho từng dòng theo giá, làm tròn tới 100đ (BR-37). Dòng cuối nhận phần còn lại.
 * Trả về số tiền khách thật trả cho mỗi dòng.
 */
export function paidPerLine(lines: { price: number; qty: number }[], discount: number) {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  let rest = discount;
  return lines.map((line, i) => {
    const full = line.price * line.qty;
    const off = i === lines.length - 1 ? rest : Math.round((discount * full) / subtotal / 100) * 100;
    rest -= off;
    return full - off;
  });
}

const two = (n: number) => String(n).padStart(2, '0');
export const dayMonth = (date: Date) => `${two(date.getDate())}/${two(date.getMonth() + 1)}`;

/** Đặt ngày 22/12 giao Hà Nội → "23/12 – 24/12" */
export function deliveryRange(createdAt: string, province: string) {
  return deliveryDays(province)
    .map((days) => {
      const date = new Date(createdAt);
      date.setDate(date.getDate() + days);
      return dayMonth(date);
    })
    .join(' – ');
}

export const clock = (date: Date) => `${two(date.getHours())}:${two(date.getMinutes())}`;

/** "22/12/2026, 10:15" */
export function orderTime(createdAt: string) {
  const date = new Date(createdAt);
  return `${dayMonth(date)}/${date.getFullYear()}, ${clock(date)}`;
}

/** Bỏ dấu cách và dấu chấm, đổi +84 thành 0. */
export const cleanPhone = (text: string) => text.replace(/[\s.-]/g, '').replace(/^\+?84(?=\d{9}$)/, '0');
export const isPhone = (text: string) => /^0\d{9}$/.test(cleanPhone(text));
/** 0934123512 → "0934 123 512" */
export const showPhone = (text: string) => cleanPhone(text).replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');

/** Cân nặng từ bao nhiêu kg thì sang size S, M, L, XL, theo bảng ở Figma S-42. */
const WEIGHT_FROM = [42, 48, 54, 60];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
/** Cân nặng hợp với một size: "48 – 53 kg" */
export function weightOf(size: string) {
  const i = SIZES.indexOf(size);
  if (i === 0) return `Dưới ${WEIGHT_FROM[0]} kg`;
  return i < 4 ? `${WEIGHT_FROM[i - 1]} – ${WEIGHT_FROM[i] - 1} kg` : `Từ ${WEIGHT_FROM[3]} kg`;
}

/** Gợi ý size theo chiều cao và cân nặng. Mốc là GIẢ ĐỊNH, chờ bảng size của từng nhãn. */
export function suggestSize(height: number, weight: number, sizes: string[]) {
  if (!(height >= 130 && height <= 200 && weight >= 30 && weight <= 120)) return null;
  const order = SIZES;
  const byWeight = WEIGHT_FROM.filter((from) => weight >= from).length;
  const wanted = Math.min(order.length - 1, byWeight + (height >= 170 ? 1 : 0));
  const have = sizes.map((size) => order.indexOf(size)).filter((i) => i >= 0);
  if (have.length === 0) return null;
  return order[have.reduce((best, i) => (Math.abs(i - wanted) < Math.abs(best - wanted) ? i : best))];
}

const channel = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const bright = (rgb: number[]) => (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000;
const ACCENTS = ['#D9B26A', '#373F44', '#5E6684', '#987D4A', '#B5525C', '#F5F0E6', '#FFFFFF'];

/** Đổi màu hình minh họa sang màu khách chọn, giữ chỗ đậm nhạt và các chi tiết như khóa, nhãn. */
export function recolor(svg: string, base: string, color: Color) {
  const from = base.toUpperCase();
  const to = channel(color.hex);
  if (from === color.hex.toUpperCase()) return svg;
  const baseLight = bright(channel(from));
  const dark = bright(to) < 90;
  return svg.replace(/"white"/g, '"#FFFFFF"').replace(/#[0-9A-Fa-f]{6}/g, (found) => {
    const hex = found.toUpperCase();
    if (hex !== from && ACCENTS.includes(hex)) return hex;
    const light = bright(channel(hex));
    const mix =
      light > baseLight
        ? to.map((c) => c + (255 - c) * ((light - baseLight) / (255 - baseLight)))
        : // Màu gần đen thì tô sáng nét gấp, nếu không sẽ chìm mất.
          dark
          ? to.map((c) => c + (255 - c) * (1 - light / baseLight) * 0.7)
          : to.map((c) => (c * light) / baseLight);
    return `#${mix.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
  });
}
