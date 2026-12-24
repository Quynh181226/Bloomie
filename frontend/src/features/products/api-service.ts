import { type Api, ApiError } from '../../lib/api.ts';
import { pictureOf } from './rules.ts';
import type { Brand, CatalogService, Industry, Rate, Variant } from './types.ts';

type ServerRate = { from: string; ratePct: number };
type ServerCatalog = {
  products: {
    id: string;
    name: string;
    categoryId: string;
    brandId: string | null;
    hidden: boolean;
    minStock: number;
    available: Record<string, number>;
    variants: {
      sku: string;
      barcode: string;
      size: string | null;
      color: string | null;
      volume: string | null;
      price: number;
    }[];
  }[];
  /** rates null khi người xem không được biết hoa hồng (D-070). */
  categories: { id: string; name: string; industry: string; hidden: boolean; rates: ServerRate[] | null }[];
  brands: Brand[];
};

const toVariant = ({ sku, barcode, size, color, volume, price }: ServerCatalog['products'][0]['variants'][0]): Variant => ({
  sku,
  barcode,
  ...(size && { size }),
  ...(color && { color }),
  ...(volume && { volume }),
  price,
});

const toServerRate = (rate?: Rate) => rate && { rate: { from: rate.from, ratePct: rate.rate } };

/** Hàng hóa với commerce-service (T038, T041). */
export function createCatalogService(api: Api): CatalogService {
  const path = 'commerce/v1';
  const send = async (method: 'POST' | 'PUT', to: string, body: object) => {
    await api.call(method, `${path}/${to}`, { body });
  };
  return {
    async load() {
      const { products, categories, brands } = await api.call<ServerCatalog>('GET', `${path}/catalog`);
      return {
        products: products.map((p) => ({ ...p, variants: p.variants.map(toVariant) })),
        categories: categories.map(({ rates, industry, ...c }) => ({
          ...c,
          industry: industry.toLowerCase() as Industry,
          rates: (rates ?? []).map((r) => ({ from: r.from, rate: r.ratePct })),
          picture: pictureOf(c.name),
        })),
        brands,
      };
    },
    async addProduct(product) {
      try {
        await send('POST', 'products', product);
        return null;
      } catch (e) {
        if (e instanceof ApiError && e.code === 'BARCODE_TAKEN' && e.body.usedBy)
          return { barcode: String(e.body.barcode), usedBy: String(e.body.usedBy) };
        throw e;
      }
    },
    updateProduct: (id, change) => send('PUT', `products/${id}`, change),
    setProductHidden: (id, hidden) => send('PUT', `products/${id}/hidden`, { hidden }),
    addCategory: ({ name, industry, rate }) =>
      send('POST', 'categories', { name, industry: industry.toUpperCase(), ...toServerRate(rate) }),
    updateCategory: (id, { name, rate }) => send('PUT', `categories/${id}`, { name, ...toServerRate(rate) }),
    setCategoryHidden: (id, hidden) => send('PUT', `categories/${id}/hidden`, { hidden }),
    addBrand: (name) => send('POST', 'brands', { name }),
  };
}
