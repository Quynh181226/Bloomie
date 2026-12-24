import {
  DEFAULT_RATE,
  findBarcodeConflict,
  isoDate,
  makeVariants,
  nextBarcodes,
  pictureOf,
  skusFor,
} from '../features/products/rules.ts';
import type { Catalog, CatalogService, Industry, Product, Rate } from '../features/products/types.ts';

/** DỮ LIỆU GIẢ cho các màn Hàng hóa. Số khả dụng của Cửa hàng 1 khớp Figma W-30. */
const CATEGORIES: [name: string, industry: Industry, rate: number][] = [
  ['Áo', 'fashion', 2],
  ['Váy', 'fashion', 2],
  ['Quần', 'fashion', 2],
  ['Túi và ví', 'accessory', 3],
  ['Giày dép', 'accessory', 3],
  ['Trang sức', 'accessory', 3],
  ['Mũ, kính, khăn', 'accessory', 3],
  ['Son môi', 'cosmetic', 3],
  ['Chăm sóc da', 'cosmetic', 3],
  ['Chống nắng', 'cosmetic', 3],
];

const BRANDS = [
  'Bloomie Studio',
  'Mộc Skin',
  'Hạ Cosmetics',
  'Linen Nhà',
  'Nhà Mây',
  'Bước Nhẹ',
  'Ánh Bạc',
  'Nắng Vàng',
  'Cỏ Thơm',
  'Dạ Hương',
];

type Seed = {
  name: string;
  category: string;
  brand: string;
  price: number;
  size?: string;
  color?: string;
  volume?: string;
  /** Khả dụng ở Cửa hàng 1, 2, 3 và kho tổng. */
  stock: [number, number, number, number];
};

const PRODUCTS: Seed[] = [
  { name: 'Áo sơ mi Linen', category: 'Áo', brand: 'Bloomie Studio', price: 349_000, size: 'S, M, L', color: 'Trắng, Be', stock: [42, 30, 26, 80] },
  { name: 'Váy hoa midi', category: 'Váy', brand: 'Bloomie Studio', price: 459_000, size: 'S, M, L', stock: [17, 12, 9, 34] },
  { name: 'Túi đeo chéo bán nguyệt', category: 'Túi và ví', brand: 'Nhà Mây', price: 459_000, color: 'Đen, Kem, Nâu', stock: [14, 8, 6, 20] },
  { name: 'Giày cao gót 5 cm', category: 'Giày dép', brand: 'Bước Nhẹ', price: 590_000, size: '36, 37, 38, 39', color: 'Đen, Kem', stock: [22, 15, 11, 30] },
  { name: 'Bông tai giọt nước', category: 'Trang sức', brand: 'Ánh Bạc', price: 159_000, color: 'Bạc, Vàng', stock: [31, 24, 18, 40] },
  { name: 'Quần ống suông', category: 'Quần', brand: 'Linen Nhà', price: 399_000, size: 'S, M, L', stock: [0, 5, 0, 12] },
  { name: 'Son lì', category: 'Son môi', brand: 'Hạ Cosmetics', price: 199_000, volume: '1.2 g, 2.4 g, 3.2 g, 4.5 g', stock: [63, 41, 38, 90] },
  { name: 'Kem chống nắng', category: 'Chống nắng', brand: 'Nắng Vàng', price: 289_000, volume: '50 ml', stock: [28, 19, 16, 45] },
  { name: 'Nước hoa hồng', category: 'Chăm sóc da', brand: 'Mộc Skin', price: 259_000, volume: '150 ml', stock: [31, 22, 17, 38] },
];

function seed(): Catalog {
  const categories = CATEGORIES.map(([name, industry, rate], i) => ({
    id: `c${i + 1}`,
    name,
    industry,
    picture: pictureOf(name),
    hidden: false,
    rates: [{ from: '2026-12-01', rate }],
  }));
  const brands = BRANDS.map((name, i) => ({ id: `b${i + 1}`, name }));
  const products: Product[] = [];
  for (const { name, category, brand, price, stock, size = '', color = '', volume = '' } of PRODUCTS) {
    const { id: categoryId, industry } = categories.find((c) => c.name === category)!;
    const before = products.flatMap((p) => p.variants);
    const options = makeVariants(industry, { size, color, volume });
    const skus = skusFor(name, options, before.map((v) => v.sku));
    const barcodes = nextBarcodes(before.map((v) => v.barcode), options.length);
    products.push({
      id: `p${products.length + 1}`,
      name,
      categoryId,
      brandId: brands.find((b) => b.name === brand)!.id,
      variants: options.map((option, i) => ({ ...option, sku: skus[i], barcode: barcodes[i], price })),
      available: { ch1: stock[0], ch2: stock[1], ch3: stock[2], kho: stock[3] },
      minStock: 5,
      hidden: false,
    });
  }
  return { products, categories, brands };
}

const withRate = (rates: Rate[], next?: Rate) =>
  next ? [...rates.filter((r) => r.from !== next.from), next].sort((a, b) => a.from.localeCompare(b.from)) : rates;

const patch = <T extends { id: string }>(list: T[], id: string, change: (item: T) => Partial<T>) =>
  list.map((item) => (item.id === id ? { ...item, ...change(item) } : item));

/** Màn Kho giả báo số vừa nhập về đây. */
export type MockCatalog = CatalogService & { addStock(sku: string, placeId: string, count: number): void };

/** Giữ dữ liệu trong bộ nhớ, tải lại trang là về ban đầu. */
export function createMockCatalog(delay = 0): MockCatalog {
  let data = seed();
  let lastId = 100;
  const wait = () => new Promise((done) => setTimeout(done, delay));

  return {
    async load() {
      await wait();
      return data;
    },
    async addProduct(input) {
      await wait();
      const conflict = findBarcodeConflict(input.variants, data.products);
      if (conflict) return conflict;
      const product = { ...input, id: `p${++lastId}`, available: {}, minStock: 5, hidden: false };
      data = { ...data, products: [product, ...data.products] };
      return null;
    },
    async updateProduct(id, { categoryId, minStock, price }) {
      await wait();
      const products = patch(data.products, id, ({ variants }) => ({
        categoryId,
        minStock,
        variants: price ? variants.map((v) => ({ ...v, price })) : variants,
      }));
      data = { ...data, products };
    },
    async setProductHidden(id, hidden) {
      await wait();
      data = { ...data, products: patch(data.products, id, () => ({ hidden })) };
    },
    async addCategory({ name, industry, rate = { from: isoDate(new Date()), rate: DEFAULT_RATE[industry] } }) {
      await wait();
      const category = { id: `c${++lastId}`, name, industry, rates: [rate], hidden: false };
      data = { ...data, categories: [...data.categories, category] };
    },
    async updateCategory(id, { name, rate }) {
      await wait();
      const categories = patch(data.categories, id, ({ rates }) => ({ name, rates: withRate(rates, rate) }));
      data = { ...data, categories };
    },
    async setCategoryHidden(id, hidden) {
      await wait();
      data = { ...data, categories: patch(data.categories, id, () => ({ hidden })) };
    },
    async addBrand(name) {
      await wait();
      data = { ...data, brands: [...data.brands, { id: `b${++lastId}`, name }] };
    },
    addStock(sku, placeId, count) {
      const { id } = data.products.find((p) => p.variants.some((v) => v.sku === sku))!;
      const products = patch(data.products, id, ({ available }) => ({
        available: { ...available, [placeId]: (available[placeId] ?? 0) + count },
      }));
      data = { ...data, products };
    },
  };
}
