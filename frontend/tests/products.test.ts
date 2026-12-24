import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  availableAt,
  buildRows,
  canEditProducts,
  canSeeCommission,
  checkCategoryName,
  checkProduct,
  currentRate,
  DEFAULT_RATE,
  findBarcodeConflict,
  makeVariants,
  nextBarcodes,
  parseAmount,
  parseRate,
  priceLabel,
  rowsMatch,
  searchProducts,
  skusFor,
  showDate,
  splitList,
  startDates,
} from '../src/features/products/rules.ts';
import type { Product, VariantDraft } from '../src/features/products/types.ts';
import { createMockCatalog } from '../src/mocks/products.ts';

const row = (part: Partial<VariantDraft>): VariantDraft => ({ barcode: '', price: null, ...part });
const names = (list: Product[]) => list.map((p) => p.name);

test('tách danh sách size, màu: bỏ khoảng trắng, ô trống và giá trị trùng', () => {
  assert.deepEqual(splitList(' S, M ,L,, m '), ['S', 'M', 'L']);
  assert.deepEqual(splitList('  '), []);
});

test('thời trang: 3 size × 2 màu ra 6 biến thể, xếp theo màu rồi tới size', () => {
  const made = makeVariants('fashion', { size: 'S, M, L', color: 'Trắng, Be', volume: '' });
  assert.deepEqual(
    made.map((v) => `${v.color}/${v.size}`),
    ['Trắng/S', 'Trắng/M', 'Trắng/L', 'Be/S', 'Be/M', 'Be/L'],
  );
});

test('mỹ phẩm chỉ theo dung tích, chữ còn lại ở ô size và màu không tính', () => {
  const made = makeVariants('cosmetic', { size: 'S, M', color: 'Trắng', volume: '30 ml, 50 ml' });
  assert.deepEqual(made, [{ volume: '30 ml' }, { volume: '50 ml' }]);
});

test('túi chỉ có màu, mũ không có size và màu vẫn tạo được', () => {
  assert.equal(makeVariants('accessory', { size: '', color: 'Đen, Kem', volume: '' }).length, 2);
  assert.deepEqual(makeVariants('accessory', { size: '', color: '', volume: '' }), [{}]);
});

test('SKU ghép từ tên, màu, size không dấu', () => {
  const rows = [row({ size: 'S', color: 'Trắng' }), row({ size: 'M', color: 'Be' }), row({ color: 'Đỏ đô' })];
  assert.deepEqual(skusFor('Áo sơ mi Linen', rows, []), ['ASM-TR-S', 'ASM-BE-M', 'ASM-DD']);
  assert.deepEqual(skusFor('Serum C', [row({ volume: '30 ml' })], []), ['SC-30ML']);
});

test('SKU không trùng: hai màu viết tắt giống nhau, hoặc mã đã có ở sản phẩm khác', () => {
  assert.deepEqual(skusFor('Mũ len', [row({ color: 'Hồng' }), row({ color: 'Hổ phách' }), row({ color: 'Hoa' })], []), [
    'ML-HO',
    'ML-HP',
    'ML-HO2',
  ]);
  assert.deepEqual(skusFor('Áo sơ mi Lụa', [row({ size: 'S', color: 'Trắng' })], ['ASM-TR-S']), ['ASM2-TR-S']);
  assert.deepEqual(
    skusFor('Áo sơ mi Lụa', [row({ size: 'S', color: 'Trắng' }), row({ size: 'M', color: 'Đen' })], ['ASM-TR-S']),
    ['ASM2-TR-S', 'ASM2-DE-M'],
  );
  assert.deepEqual(skusFor('Áo', [row({ size: 'S', color: 'Hồng' }), row({ size: 'S', color: 'Hoa' })], []), ['AO-HO-S', 'AO-HO2-S']);
});

test('mã vạch sinh ra đủ 13 số, đúng số kiểm tra EAN-13 và né mã đã dùng', () => {
  const first = nextBarcodes([], 3);
  assert.equal(new Set(first).size, 3);
  for (const code of first) {
    assert.match(code, /^\d{13}$/);
    const sum = [...code].reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0);
    assert.equal(sum % 10, 0, code);
  }
  const next = nextBarcodes(first, 2);
  assert.ok(next.every((code) => !first.includes(code)));
});

test('mã vạch đã dùng cho sản phẩm khác thì báo tên sản phẩm đó', async () => {
  const { products } = await createMockCatalog().load();
  const dress = products.find((p) => p.name === 'Váy hoa midi')!;
  const taken = dress.variants[0].barcode;
  assert.deepEqual(findBarcodeConflict([row({ barcode: '111' }), row({ barcode: ` ${taken} ` })], products), {
    barcode: taken,
    usedBy: 'Váy hoa midi',
  });
  assert.equal(findBarcodeConflict([row({ barcode: '111' }), row({ barcode: '222' })], products), null);
});

test('hai dòng trong cùng bảng trùng mã vạch cũng bị báo, ô trống thì không', () => {
  assert.deepEqual(findBarcodeConflict([row({ barcode: '111' }), row({ barcode: '111' })], []), {
    barcode: '111',
    usedBy: null,
  });
  assert.equal(findBarcodeConflict([row({}), row({})], []), null);
});

test('đọc số tiền gõ có chấm và chữ đ', () => {
  assert.equal(parseAmount('349.000đ'), 349_000);
  assert.equal(parseAmount(''), null);
  assert.equal(parseAmount('0'), 0);
});

test('lưu sản phẩm: thiếu tên, nhóm, biến thể hoặc giá 0đ thì báo từng chỗ', () => {
  const good = { name: 'Áo', categoryId: 'c1', price: 100_000, rows: [row({ barcode: '111' })] };
  assert.deepEqual(checkProduct(good), {});
  assert.deepEqual(Object.keys(checkProduct({ name: ' ', categoryId: null, price: 0, rows: [] })).sort(), [
    'categoryId',
    'name',
    'price',
    'rows',
  ]);
  assert.ok(checkProduct({ ...good, rows: [row({ barcode: '111', price: 0 })] }).rows);
  assert.ok(checkProduct({ ...good, rows: [row({ barcode: ' ' })] }).rows);
});

test('tìm theo tên không dấu, SKU, mã vạch và lọc theo ngành, nhóm', async () => {
  const { products, categories } = await createMockCatalog().load();
  const find = (part: object) =>
    names(searchProducts(products, categories, { text: '', industry: null, categoryId: null, ...part }));
  assert.equal(find({}).length, 9);
  assert.deepEqual(find({ text: 'ao so mi' }), ['Áo sơ mi Linen']);
  assert.deepEqual(find({ text: 'đeo chéo' }), ['Túi đeo chéo bán nguyệt']);
  assert.deepEqual(find({ text: 'asm-tr' }), ['Áo sơ mi Linen']);
  const lipstick = products.find((p) => p.name === 'Son lì')!;
  assert.deepEqual(find({ text: lipstick.variants[1].barcode }), ['Son lì']);
  assert.deepEqual(find({ industry: 'cosmetic' }), ['Son lì', 'Kem chống nắng', 'Nước hoa hồng']);
  assert.deepEqual(find({ categoryId: categories.find((c) => c.name === 'Quần')!.id }), ['Quần ống suông']);
  assert.deepEqual(find({ text: 'áo len cổ lọ' }), []);
});

test('hoa hồng: dùng mức có hiệu lực hôm nay, mức hẹn ngày sau chưa tính', () => {
  const rates = [
    { from: '2026-12-01', rate: 3 },
    { from: '2027-01-01', rate: 4 },
  ];
  assert.deepEqual(currentRate(rates, '2026-12-31'), rates[0]);
  assert.deepEqual(currentRate(rates, '2027-01-01'), rates[1]);
  assert.equal(currentRate(rates, '2026-11-30'), null);
});

test('ngày áp dụng: hôm nay hoặc ngày đầu của 3 tháng tới', () => {
  assert.deepEqual(startDates('2026-12-24'), ['2026-12-24', '2027-01-01', '2027-02-01', '2027-03-01']);
  assert.equal(showDate('2027-01-05'), '05/01/2027');
});

test('đọc % hoa hồng: nhận dấu phẩy, chặn chữ và số ngoài 0 đến 100', () => {
  assert.deepEqual(['3', '2,5', ' 0 ', '4%'].map(parseRate), [3, 2.5, 0, 4]);
  assert.deepEqual(['', 'ba', '-1', '101'].map(parseRate), [null, null, null, null]);
});

test('hoa hồng mặc định theo ngành (BR-11)', () => {
  assert.deepEqual(DEFAULT_RATE, { fashion: 2, cosmetic: 3, accessory: 3 });
});

test('khả dụng theo nơi đang xem, xem tất cả thì cộng lại', async () => {
  const { products } = await createMockCatalog().load();
  const shirt = products[0];
  assert.equal(availableAt(shirt, 'ch1'), 42);
  const all = ['ch1', 'ch2', 'ch3', 'kho'].reduce((s, id) => s + availableAt(shirt, id), 0);
  assert.equal(availableAt(shirt, null), all);
  assert.ok(all > 42);
});

test('giá trong danh sách: các biến thể khác giá thì ghi "từ"', () => {
  const p = (...prices: number[]) => ({ variants: prices.map((price) => ({ price })) }) as Product;
  assert.equal(priceLabel(p(349_000, 349_000)), '349.000đ');
  assert.equal(priceLabel(p(289_000, 199_000)), 'từ 199.000đ');
});

test('Chủ và Quản lý thêm, sửa, ẩn hàng hóa (D-083); chỉ Chủ thấy hoa hồng (D-070)', () => {
  assert.deepEqual([canEditProducts(['owner']), canEditProducts(['manager']), canEditProducts(['staff'])], [true, true, false]);
  assert.deepEqual([canSeeCommission(['owner']), canSeeCommission(['manager']), canSeeCommission(['staff'])], [true, false, false]);
});

test('tên nhóm không được trống hoặc trùng, sửa chính nó thì được', () => {
  const list = [{ id: 'a', name: 'Son môi' }];
  assert.ok(checkCategoryName(' ', list));
  assert.ok(checkCategoryName('son  môi', list));
  assert.equal(checkCategoryName('Son môi', list, 'a'), null);
  assert.equal(checkCategoryName('Son dưỡng', list), null);
});

test('lưu sản phẩm mới: có trong danh sách, chưa có hàng; mã vạch trùng thì từ chối', async () => {
  const service = createMockCatalog();
  const { categories, products } = await service.load();
  const input = {
    name: 'Áo len cổ lọ',
    categoryId: categories[0].id,
    brandId: null,
    variants: [{ sku: 'ALC-DE-S', size: 'S', color: 'Đen', barcode: '999', price: 390_000 }],
  };
  assert.equal(await service.addProduct(input), null);
  const saved = (await service.load()).products.find((p) => p.name === 'Áo len cổ lọ')!;
  assert.equal(availableAt(saved, null), 0);
  const barcode = products[0].variants[0].barcode;
  const conflict = await service.addProduct({ ...input, variants: [{ ...input.variants[0], sku: 'X', barcode }] });
  assert.deepEqual(conflict, { barcode, usedBy: 'Áo sơ mi Linen' });
  assert.equal((await service.load()).products.length, 10);
});

test('đổi giá áp cho mọi biến thể; bỏ trống giá mới thì giữ giá cũ', async () => {
  const service = createMockCatalog();
  const { products } = await service.load();
  const { id, categoryId } = products[0];
  await service.updateProduct(id, { categoryId, minStock: 7 });
  let now = (await service.load()).products[0];
  assert.ok(now.variants.every((v) => v.price === 349_000));
  assert.equal(now.minStock, 7);
  await service.updateProduct(id, { categoryId, minStock: 7, price: 329_000 });
  now = (await service.load()).products[0];
  assert.ok(now.variants.every((v) => v.price === 329_000));
});

test('ẩn rồi hiện lại nhóm và sản phẩm, không mất dữ liệu', async () => {
  const service = createMockCatalog();
  const { categories, products } = await service.load();
  await service.setCategoryHidden(categories[0].id, true);
  await service.setProductHidden(products[0].id, true);
  let now = await service.load();
  assert.ok(now.categories[0].hidden && now.products[0].hidden);
  assert.equal(now.products[0].categoryId, categories[0].id);
  await service.setCategoryHidden(categories[0].id, false);
  now = await service.load();
  assert.ok(!now.categories[0].hidden);
});

test('đặt mức hoa hồng mới cho nhóm: giữ mức cũ, cùng ngày thì thay', async () => {
  const service = createMockCatalog();
  const { id, name, rates } = (await service.load()).categories[0];
  await service.updateCategory(id, { name, rate: { from: '2027-01-01', rate: 5 } });
  await service.updateCategory(id, { name, rate: { from: '2027-01-01', rate: 4 } });
  const now = (await service.load()).categories[0];
  assert.deepEqual(now.rates, [...rates, { from: '2027-01-01', rate: 4 }]);
});

test('sinh lại biến thể: dòng cũ giữ mã vạch và giá đã sửa, dòng mới có mã chưa dùng', () => {
  const typed = { size: 'S', color: 'Trắng', volume: '' };
  const first = buildRows(makeVariants('fashion', typed), [], []);
  const edited = [{ ...first[0], barcode: '777', price: 99_000 }];
  const again = buildRows(makeVariants('fashion', { ...typed, size: 'S, M' }), edited, [first[0].barcode]);
  assert.deepEqual(again[0], edited[0]);
  assert.equal(again[1].price, null);
  assert.ok(!['777', first[0].barcode].includes(again[1].barcode));
});

test('đổi size sau khi sinh thì bảng không còn khớp, phải sinh lại', () => {
  const typed = { size: 'S, M', color: 'Trắng', volume: '' };
  const rows = buildRows(makeVariants('fashion', typed), [], []);
  assert.ok(rowsMatch(rows, makeVariants('fashion', typed)));
  assert.ok(!rowsMatch(rows, makeVariants('fashion', { ...typed, size: 'S, L' })));
  assert.ok(!rowsMatch(rows, makeVariants('fashion', { ...typed, size: 'S' })));
});
