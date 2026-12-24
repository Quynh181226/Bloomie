import assert from 'node:assert/strict';
import { test } from 'node:test';

import { activeFilters, clearFilters, filterProducts, optionsOf, readFilters, writeFilters } from '../src/features/shop/catalog.ts';
import {
  addLine, checkLines, cleanPhone, deliveryRange, isPhone, isSoldOut, payable, percentOff, recolor, stockKey, suggestSize, totalsOf, withPromo,
} from '../src/features/shop/rules.ts';
import { SECTIONS } from '../src/features/shop/sections.ts';
import type { PlaceResult, Promo, ShopState } from '../src/features/shop/types.ts';
import { createSaved } from '../src/lib/saved.ts';
import art from '../src/mocks/shop-art.json' with { type: 'json' };
import { createMockShop, EMPTY_SHOP } from '../src/mocks/shop-service.ts';
import { BRANDS, FEATURED, PRODUCTS } from '../src/mocks/shop.ts';

const money: Promo = { code: 'BLOOM50', label: '', kind: 'money', off: 50_000 };
const ship: Promo = { code: 'FREESHIP', label: '', kind: 'ship' };
const get = (slug: string) => PRODUCTS.find((p) => p.slug === slug)!;
const base = { picked: {}, sort: 'new' as const };

test('hàng mẫu đủ 102 món, địa chỉ không trùng, mọi liên kết đều có thật', () => {
  assert.equal(PRODUCTS.length, 102);
  assert.equal(new Set(PRODUCTS.map((p) => p.slug)).size, 102);
  const count = (department: string, group?: string) =>
    PRODUCTS.filter((p) => p.department === department && (!group || p.group === group)).length;
  assert.deepEqual(SECTIONS.map((s) => count(s.slug)), [29, 44, 29]);
  assert.deepEqual(SECTIONS.flatMap((s) => s.groups.map((g) => count(s.slug, g.slug))), [14, 6, 9, 12, 10, 14, 8, 9, 11, 5, 4]);
  const slugs = [...PRODUCTS.flatMap((p) => p.pairsWith), ...Object.values(FEATURED).flat(), ...SECTIONS.flatMap((s) => s.picks)];
  for (const slug of slugs) assert.ok(get(slug), slug);
  for (const p of PRODUCTS) {
    assert.ok(p.art in art, p.art);
    assert.ok(BRANDS.some(([name]) => name === p.brand), p.brand);
    assert.equal(p.pairsWith.length, 4, p.slug);
  }
  assert.equal(PRODUCTS.filter((p) => p.isNew).length, FEATURED.arrivals.length);
});

test('phí giao: Hà Nội 20.000đ, tỉnh khác 35.000đ, đủ 500.000đ hoặc có mã freeship thì miễn phí', () => {
  const small = [{ price: 189_000, qty: 1 }];
  assert.deepEqual(totalsOf(small, [], 'Hà Nội'), { subtotal: 189_000, discount: 0, shipping: 20_000, total: 209_000 });
  assert.equal(totalsOf(small, [], 'Đà Nẵng').shipping, 35_000);
  assert.equal(totalsOf(small, []).shipping, null);
  assert.equal(totalsOf(small, [ship], 'Đà Nẵng').shipping, 0);
  assert.equal(totalsOf([{ price: 250_000, qty: 2 }], [], 'Đà Nẵng').shipping, 0);
});

test('đơn mẫu trên Figma ra 1.007.000đ hoặc 957.000đ khi có mã BLOOM50', () => {
  const lines = ['ao-so-mi-linen', 'tui-deo-cheo-ban-nguyet', 'son-li'].map((slug) => ({ price: get(slug).price, qty: 1 }));
  assert.equal(totalsOf(lines, [], 'Hà Nội').total, 1_007_000);
  assert.equal(totalsOf(lines, [money], 'Hà Nội').total, 957_000);
});

test('mỗi đơn một mã giảm tiền và một mã freeship, giảm không quá tiền hàng', () => {
  const both = withPromo(withPromo([], money), ship);
  assert.deepEqual(both.map((p) => p.code), ['BLOOM50', 'FREESHIP']);
  const other: Promo = { code: 'KHAC', label: '', kind: 'money', off: 90_000 };
  assert.deepEqual(withPromo(both, other).map((p) => p.code), ['FREESHIP', 'KHAC']);
  assert.equal(totalsOf([{ price: 55_000, qty: 1 }], [other, ship], 'Hà Nội').total, 0);
});

test('giỏ cộng dồn món trùng, báo món vượt số còn và bỏ món hết khỏi tổng', () => {
  const shirt = { slug: 'ao-so-mi-linen', variant: 'Trắng / M', qty: 1 };
  const lipstick = { slug: 'son-li', variant: '02 Đỏ gạch', qty: 1 };
  const lines = addLine(addLine(addLine([], shirt), { ...shirt, qty: 2 }), lipstick);
  assert.deepEqual(lines.map((l) => l.qty), [3, 1]);
  const checked = checkLines(lines, PRODUCTS, { [stockKey('son-li', '02 Đỏ gạch')]: 12 });
  assert.deepEqual(checked.map((l) => [l.problem, l.left]), [['tooMany', 2], ['soldOut', 0]]);
  assert.equal(totalsOf(payable(checked), []).subtotal, 349_000 * 3);
  assert.ok(isSoldOut(get('quan-ong-suong'), {}));
  assert.equal(percentOff(get('ao-khoac-dang-dai')), 20);
});

test('bộ lọc nằm trong địa chỉ và đọc lại đúng', () => {
  const tops = PRODUCTS.filter((p) => p.group === 'tops');
  const filters = readFilters({ size: 'm', color: 'trang,be', brand: 'bloomie-studio', to: '400000', sort: 'low', from: 'abc' });
  assert.deepEqual(writeFilters(filters), {
    skin: undefined, need: undefined, material: undefined, kind: undefined, from: undefined,
    size: 'm', color: 'trang,be', brand: 'bloomie-studio', to: '400000', sort: 'low',
  });
  const found = filterProducts(tops, filters);
  assert.ok(found.length > 0 && found.every((p) => p.price <= 400_000 && p.brand === 'Bloomie Studio'));
  assert.deepEqual(found.map((p) => p.price), found.map((p) => p.price).sort((a, b) => a - b));
  assert.deepEqual(activeFilters(filters, tops, String).map((f) => f.label), ['Size M', 'Trắng', 'Be', 'Bloomie Studio', 'Đến 400000']);
  assert.equal(filterProducts(tops, clearFilters(filters)).length, 14);
  assert.equal(filterProducts(tops, { ...base, kind: 'ao-so-mi' }).length, 4);
});

test('lựa chọn lọc hiện đúng số sản phẩm', () => {
  const fashion = PRODUCTS.filter((p) => p.department === 'fashion');
  const beauty = PRODUCTS.filter((p) => p.department === 'beauty');
  assert.deepEqual(optionsOf(fashion, 'brand').map((o) => [o.label, o.count]), [['Bloomie Studio', 22], ['Linen Nhà', 7]]);
  assert.deepEqual(optionsOf(fashion, 'size').map((o) => o.label), ['XS', 'S', 'M', 'L', 'XL']);
  assert.deepEqual(Object.fromEntries(optionsOf(beauty, 'skin').map((o) => [o.label, o.count])), {
    'Da dầu': 6, 'Da hỗn hợp': 6, 'Da nhạy cảm': 5, 'Da khô': 4,
  });
  assert.deepEqual(optionsOf(beauty, 'size'), []);
});

test('số điện thoại, ngày giao và gợi ý size', () => {
  assert.equal(cleanPhone('+84 934 123 512'), '0934123512');
  assert.ok(isPhone('0934 123 512'));
  assert.ok(!isPhone('0934 123 51'));
  assert.equal(deliveryRange('2026-12-22T10:15:00', 'Hà Nội'), '23/12 – 24/12');
  assert.equal(deliveryRange('2026-12-30T10:15:00', 'Đà Nẵng'), '02/01 – 04/01');
  assert.equal(suggestSize(160, 50, ['S', 'M', 'L']), 'M');
  assert.equal(suggestSize(175, 80, ['S', 'M', 'L']), 'L');
  assert.equal(suggestSize(0, 50, ['S']), null);
});

test('đổi màu hình giữ nguyên nét khi trùng màu gốc và đổi hết màu vải khi khác', () => {
  const svg = '<path fill="#B5525C"/><path fill="#91424A"/><path fill="#D9B26A"/>';
  assert.equal(recolor(svg, '#B5525C', { name: '', hex: '#b5525c' }), svg);
  const blue = recolor(svg, '#B5525C', { name: '', hex: '#8FBFE3' });
  assert.match(blue, /^<path fill="#8fbfe3"\/>/i);
  assert.ok(!blue.includes('#91424A') && blue.includes('#D9B26A'));
});

const receiver = { name: 'Mai Lan', phone: '0934 123 512', province: 'Hà Nội', ward: 'Thanh Xuân', street: '12 Nguyễn Trãi', note: '' };
const shirt = { slug: 'ao-so-mi-linen', variant: 'Trắng / M', qty: 2 };
const newShop = () => {
  const saved = createSaved<ShopState>('shop', EMPTY_SHOP, () => null);
  return { saved, shop: createMockShop(saved) };
};
const placed = (result: PlaceResult) => {
  assert.ok('order' in result, JSON.stringify(result));
  return result.order;
};

test('COD giữ hàng ngay, người đặt sau không mua được món vừa hết', async () => {
  const { saved, shop } = newShop();
  const order = placed(await shop.placeOrder({ lines: [shirt], codes: ['BLOOM50'], payment: 'cod', receiver }));
  assert.deepEqual([order.code, order.status, order.total], ['DO-0149', 'placed', 648_000]);
  const next = await shop.placeOrder({ lines: [{ ...shirt, qty: 1 }], codes: [], payment: 'cod', receiver });
  assert.deepEqual(next, { soldOut: { ...shirt, qty: 1 } });
  assert.equal(saved.get().orders.length, 1);
});

test('chuyển khoản chưa trả thì không giữ hàng, trả xong mà hết hàng thì hoàn đủ', async () => {
  const { saved, shop } = newShop();
  const waiting = placed(await shop.placeOrder({ lines: [shirt], codes: [], payment: 'transfer', receiver }));
  assert.deepEqual(saved.get().taken, {});
  placed(await shop.placeOrder({ lines: [{ ...shirt, qty: 1 }], codes: [], payment: 'cod', receiver }));
  const refunded = await shop.confirmTransfer(waiting.code);
  assert.deepEqual([refunded?.status, refunded?.soldOut, refunded?.total], ['refund', 'Áo sơ mi Linen', 698_000]);
  // Hỏi lại lần nữa không đổi kết quả và không trừ hàng.
  assert.deepEqual(await shop.confirmTransfer(waiting.code), refunded);
  assert.deepEqual(Object.values(saved.get().taken), [1]);
});

test('mỗi khách dùng mỗi mã một lần, đơn hủy thì trả lại lượt', async () => {
  const { shop } = newShop();
  const draft = { lines: [{ ...shirt, qty: 1 }], codes: ['BLOOM50'], payment: 'transfer' as const, receiver };
  const first = placed(await shop.placeOrder(draft));
  assert.ok('promoError' in (await shop.placeOrder({ ...draft, receiver: { ...receiver, phone: '+84934123512' } })));
  await shop.cancelOrder(first.code);
  assert.equal((await shop.confirmTransfer(first.code))?.status, 'cancelled');
  placed(await shop.placeOrder(draft));
});

test('giỏ hàng lưu lại được, dữ liệu hỏng thì bắt đầu lại', () => {
  const box = new Map<string, string>([['bad', '{']]);
  const store = () => ({ getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
  createSaved<string[]>('cart', [], store).set(['a']);
  assert.deepEqual(createSaved<string[]>('cart', [], store).get(), ['a']);
  assert.deepEqual(createSaved<string[]>('bad', [], store).get(), []);
});
