import { colorOf, isColor } from './colors.ts';
import { STORES } from './info.ts';
import { SHIPPING, variantOf } from './rules.ts';
import { SECTIONS } from './sections.ts';
import type { Department, Product, Promo, Review } from './types.ts';

/** Chín khối của trang chủ, theo Figma W-35. */
export const BLOCKS = {
  banner: 'Banner đầu trang',
  departments: 'Ba ngành hàng',
  arrivals: 'Hàng mới về',
  sale: 'Đang giảm giá',
  outfit: 'Phối sẵn',
  skincare: 'Chăm da theo nhu cầu',
  brands: 'Mua theo thương hiệu',
  booking: 'Đặt lịch tại cửa hàng',
  popular: 'Đang được mua nhiều',
} as const;
export type BlockKey = keyof typeof BLOCKS;
export type Home = { blocks: { key: BlockKey; on: boolean }[]; banner: { title: string; button: string; href: string; picks: string[] } };

/** Trang chủ khi cửa hàng chưa sửa gì. */
export const DEFAULT_HOME: Home = {
  blocks: (Object.keys(BLOCKS) as BlockKey[]).map((key) => ({ key, on: true })),
  banner: {
    title: 'Đồ mặc, phụ kiện và mỹ phẩm ở cùng một chỗ',
    button: 'Xem hàng mới',
    href: '/new',
    picks: ['vay-hoa-midi', 'tui-xach-nap-gap', 'nuoc-hoa-suong-som', 'giay-cao-got-5-cm'],
  },
};
/** Bản lưu cũ thiếu khối nào thì khối đó xếp cuối, khối lạ thì bỏ. */
export function fullHome(home: Home | null): Home {
  if (!home) return DEFAULT_HOME;
  const known = home.blocks.filter(({ key }) => key in BLOCKS);
  return { ...home, blocks: [...known, ...DEFAULT_HOME.blocks.filter(({ key }) => !known.some((b) => b.key === key))] };
}

export type Rules = { capitalFee: number; otherFee: number; freeFrom: number; nationwide: boolean; cod: boolean; transfer: boolean; replyHours: number; reopenAt: string | null };
export type Brand = [name: string, sells: string, cover: string];

/** Món ưu tiên ở từng chỗ. Món nào ngừng bán thì tự lấy món khác bù vào. */
const PREFERRED = {
  arrivals: ['dam-hai-day-satin', 'tui-xach-nap-gap', 'sneaker-de-bang', 'serum-vitamin-c', 'ao-thun-cotton', 'nuoc-hoa-suong-som', 'ao-kieu-tay-phong'],
  sale: ['ao-khoac-dang-dai', 'quan-short-linen', 'giay-bup-be', 'mat-na-giay-hop-5-mieng'],
  outfit: ['ao-so-mi-linen', 'chan-vay-xep-ly', 'tui-deo-cheo-ban-nguyet', 'giay-cao-got-5-cm', 'son-li'],
  skincare: ['sua-rua-mat-diu-nhe', 'nuoc-hoa-hong', 'kem-duong-am', 'kem-chong-nang'],
  popular: ['vay-hoa-midi', 'ao-so-mi-linen', 'son-li', 'tui-deo-cheo-ban-nguyet'],
  cart: ['bong-tai-giot-nuoc', 'khan-lua-hoa-tiet', 'ma-hong-dang-nen', 'tui-tote-canvas'],
};

/** Câu giới thiệu và món đại diện của các nhãn. Nhãn mới thì tự ghép từ hàng đang bán. */
const KNOWN_BRANDS: Brand[] = [
  ['Bloomie Studio', 'Quần áo, khăn, thắt lưng', 'ao-so-mi-linen'],
  ['Linen Nhà', 'Đồ linen', 'cardigan-len-mong'],
  ['Nhà Mây', 'Túi và ví', 'tui-deo-cheo-ban-nguyet'],
  ['Bước Nhẹ', 'Giày dép', 'giay-cao-got-5-cm'],
  ['Ánh Bạc', 'Trang sức', 'bong-tai-giot-nuoc'],
  ['Nắng Vàng', 'Mũ, kính, đồng hồ, kẹp tóc', 'mu-coi-rong-vanh'],
  ['Mộc Skin', 'Chăm sóc da', 'serum-vitamin-c'],
  ['Hạ Cosmetics', 'Trang điểm', 'son-li'],
  ['Cỏ Thơm', 'Tóc và cơ thể', 'dau-goi-thao-moc'],
  ['Dạ Hương', 'Nước hoa', 'nuoc-hoa-suong-som'],
];

export function brandsOf(products: Product[]): Brand[] {
  const names = [...new Set(products.map((p) => p.brand).filter(Boolean))];
  const order = (name: string) => KNOWN_BRANDS.findIndex((b) => b[0] === name) + 1 || KNOWN_BRANDS.length + 1;
  return names.sort((a, b) => order(a) - order(b) || a.localeCompare(b, 'vi')).map((name) => {
    const own = products.filter((p) => p.brand === name);
    const known = KNOWN_BRANDS.find((b) => b[0] === name);
    const kinds = [...new Set(own.map((p) => p.kind))].slice(0, 3).join(', ');
    return [name, known?.[1] ?? kinds, own.some((p) => p.slug === known?.[2]) ? known![2] : own[0].slug];
  });
}

type Spots = Record<keyof typeof PREFERRED, string[]>;
/** `best` là các món bán chạy do server đếm. */
export function spotsOf(products: Product[], best: string[] = []): Spots {
  const has = (slug: string) => products.some((p) => p.slug === slug);
  const pick = (from: Product[], first: string[], size: number) =>
    [...new Set([...first.filter((slug) => from.some((p) => p.slug === slug)), ...from.map((p) => p.slug)])].slice(0, size);
  const skincare = products.filter((p) => p.group === 'skincare');
  return {
    arrivals: pick(products.filter((p) => p.isNew), PREFERRED.arrivals, 60),
    sale: pick(products.filter((p) => p.was), PREFERRED.sale, 4),
    outfit: PREFERRED.outfit.filter(has),
    skincare: pick(skincare, PREFERRED.skincare, 4),
    popular: pick(products, [...best, ...PREFERRED.popular], 4),
    cart: pick(products, PREFERRED.cart, 4),
  };
}

/**
 * Hàng, nhãn, cửa hàng và quy tắc đang dùng trên website. Đọc trực tiếp ở mọi màn;
 * `setShelf` đổi tại chỗ rồi `ShopLayout` dựng lại màn đang mở.
 */
export const PRODUCTS: Product[] = [];
export const BRANDS: Brand[] = [];
export const PROMOS: Promo[] = [];
export const FEATURED: Spots = { arrivals: [], sale: [], outfit: [], skincare: [], popular: [], cart: [] };
export const SITE = {
  refundDays: 7, exchangeDays: 7, replyHours: 24, nationwide: true, cod: true, transfer: true, reopenAt: null as string | null, home: DEFAULT_HOME,
};

export type Shelf = {
  products: Product[];
  promos: Promo[];
  best?: string[];
  site?: Partial<typeof SITE>;
  fees?: Pick<Rules, 'capitalFee' | 'otherFee' | 'freeFrom'>;
  stores?: typeof STORES;
};
export function setShelf({ products, promos, best, site, fees, stores }: Shelf) {
  PRODUCTS.splice(0, PRODUCTS.length, ...products);
  BRANDS.splice(0, BRANDS.length, ...brandsOf(products));
  PROMOS.splice(0, PROMOS.length, ...promos);
  Object.assign(FEATURED, spotsOf(products, best));
  Object.assign(SITE, site);
  Object.assign(SHIPPING, fees);
  if (stores) STORES.splice(0, STORES.length, ...stores);
}

// ───────── Đọc câu trả lời của server ─────────

export type Industry = 'FASHION' | 'ACCESSORY' | 'COSMETIC';
export const DEPARTMENTS: Record<Industry, Department> = { FASHION: 'fashion', ACCESSORY: 'accessories', COSMETIC: 'beauty' };

export type ServerVariant = { id: string; color: string | null; size: string | null; volume: string | null; price: number; left: number };
/** Phần chữ và hình của trang sản phẩm, người bán nhập ở W-33. */
export type WebDetails = {
  art?: string; kind?: string; tint?: string; specs?: [string, string][]; material?: string; pairsWith?: string[]; skin?: string[]; needs?: string[];
  optionLabel?: string; colorLabel?: string; startColor?: number;
};
export type ServerProduct = {
  slug: string; name: string; brand: string | null; industry: Industry; price: number; was: number | null; isNew: boolean; reviewsOn: boolean;
  description: string | null; details: WebDetails; expiry: string | null; photos: string[]; variants: ServerVariant[];
  reviews: { name: string; date: string; stars: number; variant: string; text: string | null; photos: string[]; reply: string | null }[];
};
export type ServerPromo = { code: string; label: string; kind: 'DISCOUNT' | 'FREESHIP'; percent: number | null; amount: number | null; minOrder: number; industries: Industry[] };
export type ServerSite = {
  name: string; refundDays: number; exchangeDays: number; stores: { id: string; name: string; kind: string; address: string | null }[];
  rules: Rules; home: Home | null; promos: ServerPromo[]; popular: string[];
};

const KINDS = new Map(SECTIONS.flatMap((s) => s.groups.flatMap((g) => g.kinds.map((kind) => [kind, { department: s.slug, group: g.slug }] as const))));
/** Ngành và nhóm trên website của một loại hàng. Loại lạ thì chỉ biết ngành. */
export const placeOfKind = (kind: string, industry: Industry) => KINDS.get(kind) ?? { department: DEPARTMENTS[industry], group: '' };

export const variantName = ({ color, size, volume }: Pick<ServerVariant, 'color' | 'size' | 'volume'>) => [color, size, volume].filter(Boolean).join(' / ');
/** "2026-12-25" → "25/12/2026" */
const dayText = (iso: string) => iso.split('-').reverse().join('/');
const distinct = (list: (string | null | undefined)[]) => [...new Set(list.filter((v): v is string => !!v))];

export function toReview(r: ServerProduct['reviews'][0], photoUrl: (id: string) => string): Review {
  return { name: r.name, date: dayText(r.date), stars: r.stars, variant: r.variant, text: r.text ?? '', photos: r.photos.map(photoUrl), ...(r.reply && { reply: r.reply }) };
}

export function toProduct(row: ServerProduct, photoUrl: (id: string) => string): Product {
  const { details, variants } = row;
  const kind = details.kind ?? '';
  const place = placeOfKind(kind, row.industry);
  // Mỹ phẩm bán theo màu (son, phấn) ghi tên màu ở ô dung tích.
  const shade = (v: ServerVariant) => v.color ?? (v.volume && isColor(v.volume) ? v.volume : null);
  const names = distinct(variants.map(shade));
  const options = distinct(variants.map((v) => variantOf(v.size ?? undefined, v.volume && v.volume !== shade(v) ? v.volume : undefined)));
  const beauty = place.department === 'beauty';
  const expiry = row.expiry ? row.expiry.slice(5, 7) + '/' + row.expiry.slice(0, 4) : undefined;
  const reviews = row.reviewsOn ? row.reviews.map((r) => toReview(r, photoUrl)) : [];
  const prices = Object.fromEntries(variants.filter((v) => v.price !== row.price).map((v) => [variantName(v), v.price]));
  return {
    slug: row.slug,
    name: row.name,
    brand: row.brand ?? '',
    ...place,
    kind,
    price: row.price,
    ...(Object.keys(prices).length ? { prices } : {}),
    ...(row.was ? { was: row.was } : {}),
    isNew: row.isNew,
    art: details.art ?? '',
    tint: details.tint ?? '#ECEEF3',
    photos: row.photos.map(photoUrl),
    colorLabel: details.colorLabel ?? 'Màu',
    colors: names.map(colorOf),
    startColor: Math.min(details.startColor ?? 0, Math.max(0, names.length - 1)),
    ...(options.length ? { options: { label: details.optionLabel ?? (place.group === 'shoes' ? 'Size giày' : beauty ? 'Dung tích' : 'Size'), values: options } } : {}),
    stock: Object.fromEntries(variants.map((v) => [variantName(v), v.left])),
    reviewsOff: !row.reviewsOn,
    ...(reviews.length ? { rating: Math.round((reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length) * 10) / 10 } : {}),
    reviewCount: reviews.length,
    reviews,
    description: row.description ?? '',
    specs: [...(expiry ? ([['Lô đang bán', `Hạn dùng ${expiry}`]] as [string, string][]) : []), ...(details.specs ?? [])],
    ...(details.material && { material: details.material }),
    ...(details.skin?.length && { skin: details.skin }),
    ...(details.needs?.length && { needs: details.needs }),
    ...(expiry && { expiry }),
    pairsWith: details.pairsWith ?? [],
  };
}

export const toPromo = ({ code, label, kind, percent, amount, minOrder, industries }: ServerPromo): Promo =>
  kind === 'FREESHIP'
    ? { code, label, kind: 'ship', ...(minOrder ? { min: minOrder } : {}) }
    : {
        code, label, kind: 'money', off: amount ?? 0,
        ...(percent ? { percent } : {}), ...(minOrder ? { min: minOrder } : {}), ...(industries.length ? { departments: industries.map((i) => DEPARTMENTS[i]) } : {}),
      };

/** "Số 12 đường Mẫu 1, Hà Nội" → "số 12 đường Mẫu 1": các màn tự ghi thêm Hà Nội. */
const streetOf = (address: string | null) => {
  const street = (address ?? '').replace(/,\s*Hà Nội\s*$/, '').trim();
  return street ? street[0].toLowerCase() + street.slice(1) : 'địa chỉ đang cập nhật';
};

export function shelfOf(site: ServerSite, rows: ServerProduct[], photoUrl: (id: string) => string): Shelf {
  const { capitalFee, otherFee, freeFrom, nationwide, cod, transfer, replyHours, reopenAt } = site.rules;
  return {
    products: rows.filter((row) => row.variants.length).map((row) => toProduct(row, photoUrl)),
    promos: site.promos.map(toPromo),
    best: site.popular,
    site: { refundDays: site.refundDays, exchangeDays: site.exchangeDays, replyHours, nationwide, cod, transfer, reopenAt, home: fullHome(site.home) },
    fees: { capitalFee, otherFee, freeFrom },
    stores: site.stores.filter((s) => s.kind === 'STORE').map(({ id, name, address }) => ({ id, name, street: streetOf(address) })),
  };
}
