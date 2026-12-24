import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';

import { createCatalogService } from '../src/features/products/api-service.ts';
import { ApiError, createApi, reasonOf } from '../src/lib/api.ts';
import { createMockCatalog } from '../src/mocks/products.ts';
import { fakeGateway, memoryVault, type Seen } from './server.ts';

/** Service nối vào Gateway giả; bỏ phần đầu đường dẫn cho dễ đọc. */
async function connect(t: TestContext, answer: (seen: Seen) => [number, object?]) {
  const gateway = await fakeGateway(t, answer);
  const api = createApi(gateway.url, memoryVault());
  api.open({ accessToken: 'a', refreshToken: 'r' });
  const service = createCatalogService(api);
  const seen = () => gateway.seen.map((s) => [s.route.replace('/api/commerce/v1/', ''), s.body]);
  return { service, seen };
}

const VARIANT = { id: 'v1', sku: 'ASM-S', barcode: '893', size: 'S', color: null, volume: null, price: 349_000 };
const SHIRT = {
  id: 'p1',
  name: 'Áo sơ mi Linen',
  categoryId: 'c1',
  brandId: null,
  hidden: false,
  minStock: 5,
  available: { 'noi-1': 7 },
  variants: [VARIANT],
};
const INPUT = { name: 'Áo len', categoryId: 'c1', brandId: null, variants: [{ sku: 'AL-S', barcode: '894', size: 'S', price: 1000 }] };

test('đọc danh mục từ server, nhóm quen thuộc có hình minh họa', async (t) => {
  const { service } = await connect(t, () => [
    200,
    {
      products: [SHIRT],
      categories: [
        { id: 'c1', name: 'Áo', industry: 'FASHION', hidden: false, rates: [{ from: '2026-12-24', ratePct: 2 }] },
        { id: 'c2', name: 'Đồ bơi', industry: 'FASHION', hidden: true, rates: [] },
      ],
      brands: [{ id: 'b1', name: 'Mộc Skin' }],
    },
  ]);
  const { products, categories, brands } = await service.load();
  assert.deepEqual(products, [
    {
      id: 'p1',
      name: 'Áo sơ mi Linen',
      categoryId: 'c1',
      brandId: null,
      hidden: false,
      minStock: 5,
      available: { 'noi-1': 7 },
      variants: [{ sku: 'ASM-S', barcode: '893', size: 'S', price: 349_000 }],
    },
  ]);
  assert.deepEqual(categories, [
    { id: 'c1', name: 'Áo', industry: 'fashion', hidden: false, rates: [{ from: '2026-12-24', rate: 2 }], picture: 'shirt' },
    { id: 'c2', name: 'Đồ bơi', industry: 'fashion', hidden: true, rates: [], picture: undefined },
  ]);
  assert.deepEqual(brands, [{ id: 'b1', name: 'Mộc Skin' }]);
});

test('Quản lý không nhận được mức hoa hồng, danh mục vẫn mở được', async (t) => {
  const { service } = await connect(t, () => [
    200,
    { products: [], categories: [{ id: 'c1', name: 'Áo', industry: 'FASHION', hidden: false, rates: null }], brands: [] },
  ]);
  assert.deepEqual((await service.load()).categories[0].rates, []);
});

test('gửi đúng việc lên server', async (t) => {
  const { service, seen } = await connect(t, ({ route }) => (route.startsWith('POST') ? [201, { id: 'x' }] : [204]));
  assert.equal(await service.addProduct(INPUT), null);
  await service.updateProduct('p1', { categoryId: 'c1', minStock: 7, price: 329_000 });
  await service.setProductHidden('p1', true);
  await service.addCategory({ name: 'Son', industry: 'cosmetic', rate: { from: '2027-01-01', rate: 3.5 } });
  await service.addCategory({ name: 'Váy', industry: 'fashion' });
  await service.updateCategory('c1', { name: 'Áo kiểu' });
  await service.setCategoryHidden('c1', false);
  await service.addBrand('Mộc Skin');
  assert.deepEqual(seen(), [
    ['POST products', INPUT],
    ['PUT products/p1', { categoryId: 'c1', minStock: 7, price: 329_000 }],
    ['PUT products/p1/hidden', { hidden: true }],
    ['POST categories', { name: 'Son', industry: 'COSMETIC', rate: { from: '2027-01-01', ratePct: 3.5 } }],
    ['POST categories', { name: 'Váy', industry: 'FASHION' }],
    ['PUT categories/c1', { name: 'Áo kiểu' }],
    ['PUT categories/c1/hidden', { hidden: false }],
    ['POST brands', { name: 'Mộc Skin' }],
  ]);
});

test('mã vạch vừa bị người khác dùng thì báo của hàng nào, lỗi khác thì nói lý do của server', async (t) => {
  let body: object = { code: 'BARCODE_TAKEN', barcode: '894', usedBy: 'Váy hoa midi' };
  const { service } = await connect(t, () => [409, body]);
  assert.deepEqual(await service.addProduct(INPUT), { barcode: '894', usedBy: 'Váy hoa midi' });
  body = { code: 'SKU_TAKEN', detail: 'Mã SKU AL-S đã có.' };
  await assert.rejects(service.addProduct(INPUT), (e) => reasonOf(e) === 'Mã SKU AL-S đã có.');
});

test('mất mạng hoặc server hỏng thì không đưa lỗi kỹ thuật cho người dùng', () => {
  const offline = 'Chưa lưu được. Kiểm tra mạng rồi thử lại.';
  assert.equal(reasonOf(new TypeError('fetch failed')), offline);
  assert.equal(reasonOf(new ApiError(500, { detail: 'Hệ thống gặp lỗi' })), offline);
  assert.equal(reasonOf(new ApiError(409, { detail: 'Đã có “Áo”.' })), 'Đã có “Áo”.');
});

test('dữ liệu giả: Quản lý thêm nhóm thì lấy hoa hồng mặc định của ngành', async () => {
  const service = createMockCatalog();
  await service.addCategory({ name: 'Nước hoa', industry: 'cosmetic' });
  assert.equal((await service.load()).categories.at(-1)!.rates[0].rate, 3);
});
