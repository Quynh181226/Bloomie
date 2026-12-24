import type { Role } from '../auth/types.ts';
import { money } from '../../lib/format.ts';
import type {
  BarcodeConflict,
  Category,
  Industry,
  Product,
  Rate,
  VariantDraft,
  VariantOptions,
} from './types.ts';

/** Chữ thường, bỏ dấu, gọn khoảng trắng, để so sánh và tìm kiếm. */
export const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');

const sameText = (a: string, b: string) => tidy(a).toLowerCase() === tidy(b).toLowerCase();
const tidy = (text: string) => text.normalize('NFC').trim().replace(/\s+/g, ' ');

// Quyền theo DOC-16. Server vẫn kiểm mỗi lần gọi (Q1).
/** Dòng 8 → 10: thêm, sửa, ẩn hàng hóa và sửa giá bán (D-083). */
export const canEditProducts = (roles: Role[]) => roles.includes('owner') || roles.includes('manager');
/** Dòng 48: % hoa hồng chỉ Chủ thấy và đặt (D-070). */
export const canSeeCommission = (roles: Role[]) => roles.includes('owner');

/** "S, M, L" → ['S', 'M', 'L'] */
export const splitList = (text: string) =>
  text
    .split(',')
    .map(tidy)
    .filter((item, i, all) => item && all.findIndex((other) => sameText(other, item)) === i);

/** Tổ hợp biến thể theo ngành. Ô để trống thì biến thể không có mục đó. */
export function makeVariants(
  industry: Industry,
  typed: { size: string; color: string; volume: string },
): VariantOptions[] {
  if (industry === 'cosmetic') {
    const volumes = splitList(typed.volume);
    return volumes.length ? volumes.map((volume) => ({ volume })) : [{}];
  }
  const sizes = splitList(typed.size);
  const colors = splitList(typed.color);
  return (colors.length ? colors : [undefined]).flatMap((color) =>
    (sizes.length ? sizes : [undefined]).map((size) => ({ ...(color && { color }), ...(size && { size }) })),
  );
}

export const variantKey = (v: VariantOptions) => [v.color, v.size, v.volume].join('|');

const letters = (text: string) => plain(text).toUpperCase().replace(/[^A-Z0-9. ]/g, '');

/** Một từ lấy hai chữ đầu (Trắng → TR), nhiều từ lấy chữ đầu mỗi từ (Đỏ đô → DD). */
function shorten(text: string, words: number) {
  const parts = letters(text).split(' ').filter(Boolean);
  return parts.length > 1
    ? parts
        .slice(0, words)
        .map((w) => w[0])
        .join('')
    : (parts[0] ?? '').slice(0, 2);
}

/** Mã viết tắt cho từng giá trị, hai giá trị viết tắt giống nhau thì cái sau thêm số. */
function codesFor(values: (string | undefined)[], make: (text: string) => string) {
  const codes = new Map<string, string>();
  for (const value of values) {
    if (!value || codes.has(value)) continue;
    const base = make(value);
    let code = base;
    for (let n = 2; [...codes.values()].includes(code); n++) code = base + n;
    codes.set(value, code);
  }
  return codes;
}

/**
 * SKU cho từng biến thể, ví dụ ASM-TR-S. Mỗi SKU là duy nhất (BR-01), nên đụng mã của sản phẩm khác
 * thì thêm số vào phần tên: ASM2-TR-S.
 */
export function skusFor(name: string, rows: VariantOptions[], taken: string[]) {
  const whole = (text: string) => letters(text).replace(/ /g, '');
  const colors = codesFor(rows.map((r) => r.color), (text) => shorten(text, 3));
  const sizes = codesFor(rows.map((r) => r.size), whole);
  const volumes = codesFor(rows.map((r) => r.volume), whole);
  const used = new Set(taken);
  for (let n = 1; ; n++) {
    const code = shorten(name, 3) + (n > 1 ? n : '');
    const skus = rows.map((r) =>
      [code, colors.get(r.color ?? ''), sizes.get(r.size ?? ''), volumes.get(r.volume ?? '')]
        .filter(Boolean)
        .join('-'),
    );
    if (!skus.some((sku) => used.has(sku))) return skus;
  }
}

const BARCODE_PREFIX = '8930001';

/** Mã EAN-13 chưa ai dùng, có số kiểm tra ở cuối để máy quét đọc được. */
export function nextBarcodes(used: string[], count: number) {
  const taken = new Set(used);
  const made: string[] = [];
  for (let n = 1; made.length < count; n++) {
    const body = BARCODE_PREFIX + String(n).padStart(5, '0');
    const sum = [...body].reduce((s, digit, i) => s + Number(digit) * (i % 2 ? 3 : 1), 0);
    const code = body + ((10 - (sum % 10)) % 10);
    if (!taken.has(code)) made.push(code);
  }
  return made;
}

/** Dòng cho bảng biến thể. Dòng đã có thì giữ mã vạch và giá người dùng đã sửa. */
export function buildRows(options: VariantOptions[], old: VariantDraft[], used: string[]): VariantDraft[] {
  const kept = new Map(old.map((row) => [variantKey(row), row]));
  const fresh = nextBarcodes([...used, ...old.map((row) => row.barcode)], options.length);
  return options.map((option, i) => kept.get(variantKey(option)) ?? { ...option, barcode: fresh[i], price: null });
}

/** Bảng còn đúng với size, màu, dung tích đang gõ hay không. */
export const rowsMatch = (rows: VariantOptions[], options: VariantOptions[]) =>
  rows.length === options.length && rows.every((row, i) => variantKey(row) === variantKey(options[i]));

/** Mã vạch trùng đầu tiên, trong bảng đang nhập hoặc với sản phẩm đã có. */
export function findBarcodeConflict(rows: { barcode: string }[], products: Product[]): BarcodeConflict | null {
  const seen = new Set<string>();
  for (const row of rows) {
    const barcode = row.barcode.trim();
    if (!barcode) continue;
    const owner = products.find((p) => p.variants.some((v) => v.barcode === barcode));
    if (owner) return { barcode, usedBy: owner.name };
    if (seen.has(barcode)) return { barcode, usedBy: null };
    seen.add(barcode);
  }
  return null;
}

/** "349.000đ" → 349000. Ô trống là null. */
export function parseAmount(text: string) {
  const digits = text.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}

type ProductDraft = { name: string; categoryId: string | null; price: number | null; rows: VariantDraft[] };
export type ProductErrors = Partial<Record<keyof ProductDraft, string>>;

export function checkProduct({ name, categoryId, price, rows }: ProductDraft): ProductErrors {
  const errors: ProductErrors = {};
  if (!name.trim()) errors.name = 'Hãy nhập tên sản phẩm';
  if (!categoryId) errors.categoryId = 'Hãy chọn nhóm hàng';
  if (!price) errors.price = 'Giá bán phải lớn hơn 0đ';
  if (!rows.length) errors.rows = 'Chưa có biến thể. Bấm nút Sinh biến thể trước khi lưu.';
  else if (rows.some((r) => r.price === 0)) errors.rows = 'Có biến thể giá 0đ. Giá bán phải lớn hơn 0đ.';
  else if (rows.some((r) => !r.barcode.trim())) errors.rows = 'Có biến thể chưa có mã vạch.';
  return errors;
}

export type ProductFilter = { text: string; industry: Industry | null; categoryId: string | null };

export function searchProducts(products: Product[], categories: Category[], filter: ProductFilter) {
  const text = plain(filter.text);
  const industryOf = new Map(categories.map((c) => [c.id, c.industry]));
  return products.filter(
    (p) =>
      (!filter.industry || industryOf.get(p.categoryId) === filter.industry) &&
      (!filter.categoryId || p.categoryId === filter.categoryId) &&
      (!text ||
        plain(p.name).includes(text) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(text) || v.barcode.includes(text))),
  );
}

/** Tồn khả dụng ở một nơi, hoặc cộng mọi nơi khi place là null. */
export const availableAt = (product: Product, place: string | null) =>
  place ? (product.available[place] ?? 0) : Object.values(product.available).reduce((a, b) => a + b, 0);

export function priceLabel({ variants }: Product) {
  const prices = variants.map((v) => v.price);
  const low = Math.min(...prices);
  return prices.some((price) => price !== low) ? `từ ${money(low)}` : money(low);
}

/** Hoa hồng tại quầy mặc định, % (BR-11). */
export const DEFAULT_RATE: Record<Industry, number> = { fashion: 2, cosmetic: 3, accessory: 3 };

/** Hình minh họa tạm của các nhóm có trong Figma W-30. */
const PICTURES: Record<string, string> = {
  Áo: 'shirt',
  Váy: 'dress',
  Quần: 'trousers',
  'Túi và ví': 'bag',
  'Giày dép': 'shoe',
  'Trang sức': 'earrings',
  'Son môi': 'lipstick',
  'Chăm sóc da': 'toner',
  'Chống nắng': 'sunscreen',
};
export const pictureOf = (category: string): string | undefined => PICTURES[category];

/** Mức đang áp dụng vào ngày `today` (yyyy-mm-dd), null khi chưa tới ngày nào. */
export const currentRate = (rates: Rate[], today: string) =>
  rates.reduce<Rate | null>((best, r) => (r.from <= today && (!best || r.from > best.from) ? r : best), null);

const two = (n: number) => String(n).padStart(2, '0');

export const isoDate = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

/** "2027-01-05" → "05/01/2027" */
export const showDate = (iso: string) => iso.split('-').reverse().join('/');

/** Ngày chọn được cho mức hoa hồng mới: hôm nay, hoặc ngày đầu của 3 tháng tới. */
export function startDates(today: string) {
  const [year, month] = today.split('-').map(Number);
  return [today, ...[0, 1, 2].map((k) => isoDate(new Date(year, month + k, 1)))];
}

/** Lỗi của tên nhóm hoặc thương hiệu, null là dùng được. `self` là chính nó khi đang sửa. */
export function checkCategoryName(name: string, list: { id: string; name: string }[], self?: string) {
  if (!name.trim()) return 'Hãy nhập tên';
  const same = list.find((item) => item.id !== self && sameText(item.name, name));
  return same ? `Đã có “${same.name}”` : null;
}

/** "2,5" → 2.5. Không phải số từ 0 đến 100 thì null. */
export function parseRate(text: string) {
  const clean = text.replace('%', '').replace(',', '.').trim();
  const rate = Number(clean);
  return clean && rate >= 0 && rate <= 100 ? rate : null;
}

/** 2.5 → "2,5%" */
export const showRate = (rate: number) => `${String(rate).replace('.', ',')}%`;
