import { slugOf } from '../../lib/slug.ts';
import type { Product } from './types.ts';

/** Sáu màu trong bộ lọc, mỗi màu gom các sắc gần nhau. */
export const COLOR_FAMILIES = [
  { value: 'trang', label: 'Trắng', hex: '#FFFFFF' },
  { value: 'be', label: 'Be', hex: '#E9D8C2' },
  { value: 'hong', label: 'Hồng', hex: '#F9DEDE' },
  { value: 'xanh', label: 'Xanh dương', hex: '#8FBFE3' },
  { value: 'do', label: 'Đỏ', hex: '#B5525C' },
  { value: 'den', label: 'Đen', hex: '#373F44' },
];

export const FACETS = ['skin', 'need', 'size', 'color', 'brand', 'material'] as const;
export type Facet = (typeof FACETS)[number];
export const FACET_NAMES: Record<Facet | 'price', string> = {
  skin: 'Loại da',
  need: 'Công dụng',
  size: 'Size',
  color: 'Màu',
  price: 'Giá',
  brand: 'Thương hiệu',
  material: 'Chất liệu',
};

export type Sort = 'new' | 'low' | 'high';
export const SORTS: { value: Sort; label: string }[] = [
  { value: 'new', label: 'Mới nhất' },
  { value: 'low', label: 'Giá thấp đến cao' },
  { value: 'high', label: 'Giá cao đến thấp' },
];

/** Bộ lọc nằm trong địa chỉ, ví dụ ?size=m&color=trang,be&to=500000, nên gửi link hoặc bấm quay lại vẫn còn. */
export type Filters = { picked: Partial<Record<Facet, string[]>>; kind?: string; from?: number; to?: number; sort: Sort };

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL'];

/** Giá trị của một sản phẩm ở từng bộ lọc, dạng chữ hiện ra. Riêng màu là mã nhóm màu. */
function valuesOf(product: Product, facet: Facet): string[] {
  if (facet === 'skin') return product.skin ?? [];
  if (facet === 'need') return product.needs ?? [];
  if (facet === 'size') return product.options?.label.startsWith('Size') ? product.options.values : [];
  if (facet === 'color') return product.colors.flatMap((c) => c.family ?? []);
  if (facet === 'brand') return [product.brand];
  return product.material ? [product.material] : [];
}

const has = (product: Product, facet: Facet, picked: string[]) =>
  valuesOf(product, facet).some((value) => picked.includes(slugOf(value)));

export type FacetOption = { value: string; label: string; count: number };

/** Các lựa chọn của một bộ lọc kèm số sản phẩm. Chỉ có một lựa chọn thì lọc cũng như không, trả về rỗng. */
export function optionsOf(products: Product[], facet: Facet): FacetOption[] {
  if (facet === 'color') {
    const used = COLOR_FAMILIES.map(({ value, label }) => ({
      value,
      label,
      count: products.filter((p) => has(p, 'color', [value])).length,
    }));
    return used.some((o) => o.count > 0) ? used : [];
  }
  const counts = new Map<string, number>();
  for (const product of products)
    for (const value of new Set(valuesOf(product, facet))) counts.set(value, (counts.get(value) ?? 0) + 1);
  const options = [...counts].map(([label, count]) => ({ value: slugOf(label), label, count }));
  // Loại nhiều hàng đứng trước.
  options.sort((a, b) => b.count - a.count);
  if (facet === 'size') {
    const rank = (label: string) => (SIZE_ORDER.includes(label) ? SIZE_ORDER.indexOf(label) : Number(label));
    options.sort((a, b) => rank(a.label) - rank(b.label));
  }
  return options.length > 1 ? options : [];
}

export function filterProducts(products: Product[], { picked, kind, from, to, sort }: Filters) {
  const found = products.filter(
    (product) =>
      (!kind || slugOf(product.kind) === kind) &&
      (from === undefined || product.price >= from) &&
      (to === undefined || product.price <= to) &&
      FACETS.every((facet) => !picked[facet]?.length || has(product, facet, picked[facet])),
  );
  if (sort === 'low') return found.sort((a, b) => a.price - b.price);
  if (sort === 'high') return found.sort((a, b) => b.price - a.price);
  // Dữ liệu mẫu không có ngày lên kệ nên hàng mới về đứng trước, còn lại giữ thứ tự cửa hàng xếp.
  return found.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
}

type Params = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const amount = (text?: string) => (text && /^\d{1,9}$/.test(text) ? Number(text) : undefined);

export function readFilters(params: Params): Filters {
  const picked: Filters['picked'] = {};
  for (const facet of FACETS) {
    const values = one(params[facet])?.split(',').filter(Boolean);
    if (values?.length) picked[facet] = values;
  }
  const sort = one(params.sort);
  return {
    picked,
    kind: one(params.kind) || undefined,
    from: amount(one(params.from)),
    to: amount(one(params.to)),
    sort: SORTS.some((s) => s.value === sort) ? (sort as Sort) : 'new',
  };
}

export function writeFilters({ picked, kind, from, to, sort }: Filters): Record<string, string | undefined> {
  return {
    ...Object.fromEntries(FACETS.map((facet) => [facet, picked[facet]?.join(',') || undefined])),
    kind,
    from: from?.toString(),
    to: to?.toString(),
    sort: sort === 'new' ? undefined : sort,
  };
}

export const toggle = (filters: Filters, facet: Facet, value: string): Filters => {
  const now = filters.picked[facet] ?? [];
  const next = now.includes(value) ? now.filter((v) => v !== value) : [...now, value];
  return { ...filters, picked: { ...filters.picked, [facet]: next } };
};

/** Bỏ các điều kiện lọc, giữ loại nhỏ và cách sắp xếp. */
export const clearFilters = ({ kind, sort }: Filters): Filters => ({ picked: {}, kind, sort });

export type ActiveFilter = { key: string; label: string; without: Filters };

/** Các điều kiện đang lọc, mỗi điều kiện kèm bộ lọc sau khi bỏ nó. */
export function activeFilters(filters: Filters, products: Product[], price: (amount: number) => string): ActiveFilter[] {
  const list = FACETS.flatMap((facet) =>
    (filters.picked[facet] ?? []).map((value) => {
      const label = optionsOf(products, facet).find((o) => o.value === value)?.label ?? value;
      return { key: `${facet}-${value}`, label: facet === 'size' ? `Size ${label}` : label, without: toggle(filters, facet, value) };
    }),
  );
  if (filters.from !== undefined)
    list.push({ key: 'from', label: `Từ ${price(filters.from)}`, without: { ...filters, from: undefined } });
  if (filters.to !== undefined)
    list.push({ key: 'to', label: `Đến ${price(filters.to)}`, without: { ...filters, to: undefined } });
  return list;
}
