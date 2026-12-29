import assert from 'node:assert/strict';
import { test } from 'node:test';

import { activeFilters, clearFilters, filterProducts, optionsOf, readFilters, writeFilters } from '../src/features/shop/catalog.ts';
import { awaitsMoney, canCancel, canReturn, cleanCode, noteOf, paymentText, statusName, stepsOf } from '../src/features/shop/orders.ts';
import {
  addLine, checkLines, cleanPhone, deliveryRange, isPhone, isSoldOut, paidPerLine, payable, percentOff, recolor, stockKey, suggestSize, totalsOf, withPromo,
} from '../src/features/shop/rules.ts';
import { byGroup, groupsOf, searchProducts, suggest } from '../src/features/shop/search.ts';
import { SECTIONS } from '../src/features/shop/sections.ts';
import type { OrderDraft, PlaceResult, Promo, ShopState } from '../src/features/shop/types.ts';
import { createSaved } from '../src/lib/saved.ts';
import art from '../src/mocks/shop-art.json' with { type: 'json' };
import { sampleOrders } from '../src/mocks/shop-orders.ts';
import { createMockShop, EMPTY_SHOP } from '../src/mocks/shop-service.ts';
import { brandsOf, DEFAULT_HOME, spotsOf } from '../src/features/shop/shelf.ts';
import { PRODUCTS } from '../src/mocks/shop.ts';

const BRANDS = brandsOf(PRODUCTS);
const FEATURED = { ...spotsOf(PRODUCTS), window: DEFAULT_HOME.banner.picks };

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
  const slugs = [...PRODUCTS.flatMap((p) => p.pairsWith), ...Object.values(FEATURED).flat(), ...SECTIONS.flatMap((s) => s.picks), ...BRANDS.map(([, , cover]) => cover)];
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
  const shop = createMockShop(saved);
  // Server giả tự tính tiền, không đọc tổng mà màn gửi.
  return { saved, shop: { ...shop, placeOrder: (draft: Omit<OrderDraft, 'total'>) => shop.placeOrder({ ...draft, total: 0 }) } };
};
const placed = (result: PlaceResult) => {
  assert.ok('order' in result, JSON.stringify(result));
  return result.order;
};

test('COD giữ hàng ngay, người đặt sau không mua được món vừa hết', async () => {
  const { saved, shop } = newShop();
  const order = placed(await shop.placeOrder({ lines: [shirt], codes: ['BLOOM50'], payment: 'cod', receiver }));
  assert.deepEqual([order.code, order.status, order.total], ['DO-0149', 'new', 648_000]);
  const next = await shop.placeOrder({ lines: [{ ...shirt, qty: 1 }], codes: [], payment: 'cod', receiver });
  assert.deepEqual(next, { soldOut: { ...shirt, qty: 0 } });
  assert.equal(saved.get().orders.length, 1);
});

test('chuyển khoản chưa trả thì không giữ hàng, trả xong mà hết hàng thì hoàn đủ', async () => {
  const { saved, shop } = newShop();
  const waiting = placed(await shop.placeOrder({ lines: [shirt], codes: [], payment: 'transfer', receiver }));
  assert.deepEqual(saved.get().taken, {});
  placed(await shop.placeOrder({ lines: [{ ...shirt, qty: 1 }], codes: [], payment: 'cod', receiver }));
  const refunded = await shop.confirmTransfer(waiting.code);
  assert.deepEqual([refunded?.status, refunded?.soldOut, refunded?.total], ['cancelled', 'Áo sơ mi Linen', 698_000]);
  assert.match(noteOf(refunded!, new Date()).text, /vừa hết hàng nên đơn đã hủy\. Hoàn đủ 698\.000đ/);
  // Hỏi lại lần nữa không đổi kết quả và không trừ hàng.
  assert.deepEqual(await shop.confirmTransfer(waiting.code), refunded);
  assert.deepEqual(Object.values(saved.get().taken), [1]);
});

test('mỗi khách dùng mỗi mã một lần, đơn hủy thì trả lại lượt', async () => {
  const { shop } = newShop();
  const draft = { lines: [shirt], codes: ['BLOOM50'], payment: 'transfer' as const, receiver };
  const first = placed(await shop.placeOrder(draft));
  assert.ok('error' in (await shop.placeOrder({ ...draft, receiver: { ...receiver, phone: '+84934123512' } })));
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

test('mã BLOOM50 chỉ tính cho đơn từ 500.000đ, đơn chưa đủ thì không mất lượt dùng', async () => {
  const { shop } = newShop();
  const draft = { codes: ['BLOOM50'], payment: 'transfer' as const, receiver };
  const small = placed(await shop.placeOrder({ ...draft, lines: [{ ...shirt, qty: 1 }] }));
  assert.deepEqual([small.discount, small.codes], [0, []]);
  assert.equal(placed(await shop.placeOrder({ ...draft, lines: [shirt] })).discount, 50_000);
});

test('tìm không cần dấu, món trùng tên đứng trước, không khớp thì trả về rỗng', () => {
  const names = (query: string) => searchProducts(PRODUCTS, query).map((p) => p.name);
  assert.deepEqual(names('ao so mi').slice(0, 4), names('Áo sơ mi').slice(0, 4));
  assert.ok(names('ao so mi').slice(0, 4).every((name) => name.startsWith('Áo sơ mi')));
  assert.ok(names('linen').length >= 8);
  assert.ok(names('linen')[0].toLowerCase().includes('linen'));
  assert.equal(names('nha may').length, PRODUCTS.filter((p) => p.brand === 'Nhà Mây').length);
  assert.ok(names('áo trắng').includes('Áo sơ mi Linen'));
  assert.deepEqual(names('áo dạ hội'), []);
  assert.deepEqual(names('  '), []);
  // Có dấu thì không lẫn chữ khác dấu, gõ sai dấu vẫn tìm được.
  assert.ok(names('đầm').every((name) => /đầm|váy/i.test(name)));
  assert.ok(names('aó thun').length > 0);
});

test('gợi ý khi gõ có từ khóa, thương hiệu và ba món', () => {
  const brands = BRANDS.map(([name]) => name);
  const found = suggest(PRODUCTS, brands, 'linen');
  assert.deepEqual([found.terms, found.brands, found.products.length], [['linen', 'áo sơ mi linen'], ['Linen Nhà'], 3]);
  assert.deepEqual(suggest(PRODUCTS, brands, 'xyz'), { terms: [], brands: [], products: [] });
  const groups = groupsOf(searchProducts(PRODUCTS, 'linen'), byGroup);
  assert.equal(groups.reduce((sum, g) => sum + g.count, 0), searchProducts(PRODUCTS, 'linen').length);
});

test('đánh giá đủ số lượng, điểm trung bình tính từ các đánh giá', () => {
  const linen = get('ao-so-mi-linen');
  assert.deepEqual([linen.rating, linen.reviewCount, linen.reviews.filter((r) => r.photo).length], [4.7, 18, 6]);
  assert.deepEqual([5, 4, 3, 2, 1].map((n) => linen.reviews.filter((r) => r.stars === n).length), [13, 4, 1, 0, 0]);
  const days = linen.reviews.map((r) => r.date.split('/').reverse().join(''));
  assert.deepEqual(days, [...days].sort().reverse());
  assert.deepEqual([get('ao-thun-cotton').rating, get('ao-thun-cotton').reviewCount], [undefined, 0]);
});

test('tra cứu đơn cần đúng cả mã và số điện thoại', async () => {
  const { shop } = newShop();
  const { code } = placed(await shop.placeOrder({ lines: [shirt], codes: [], payment: 'cod', receiver }));
  assert.deepEqual(['do 149', '0149', 'DO0149', ' do-0149 ', '#149x'].map(cleanCode), [code, code, code, code, '#149X']);
  assert.equal((await shop.findOrder('149', '+84 934 123 512'))?.code, code);
  assert.equal(await shop.findOrder(code, '0934 123 513'), null);
  assert.equal(await shop.findOrder('DO-0419', '0934 123 512'), null);
});

test('khách hủy khi đang đóng gói thì trả lại hàng và chờ hoàn tiền', async () => {
  const { saved, shop } = newShop();
  const { code } = placed(await shop.placeOrder({ lines: [shirt], codes: [], payment: 'transfer', receiver }));
  assert.ok(awaitsMoney(saved.get().orders[0]));
  assert.equal(statusName((await shop.confirmTransfer(code))!), 'Đang đóng gói');
  assert.deepEqual(Object.values(saved.get().taken), [2]);
  const order = (await shop.cancelOrder(code, 'Đổi ý, chưa cần nữa'))!;
  assert.deepEqual(Object.values(saved.get().taken), [0]);
  assert.match(noteOf(order, new Date()).text, /^Đơn đã hủy lúc \d\d:\d\d\. Hoàn đủ 698\.000đ/);
  assert.equal(paymentText(order), 'Đã chuyển khoản, đang chờ hoàn tiền');
  assert.deepEqual(stepsOf(order).map((s) => [s.label, s.state]), [
    ['Đã đặt', 'done'], ['Đang đóng gói', 'done'], ['Đã hủy: đổi ý, chưa cần nữa', 'failed'],
  ]);
});

test('hủy đơn chưa trả tiền không cộng nhầm hàng, đơn đã giao đi thì không hủy được', async () => {
  const { saved, shop } = newShop();
  const waiting = placed(await shop.placeOrder({ lines: [shirt], codes: [], payment: 'transfer', receiver }));
  placed(await shop.placeOrder({ lines: [{ ...shirt, qty: 1 }], codes: [], payment: 'cod', receiver }));
  await shop.cancelOrder(waiting.code);
  assert.deepEqual(Object.values(saved.get().taken), [1]);
  saved.set({ ...EMPTY_SHOP, orders: sampleOrders(new Date()) });
  assert.equal((await shop.cancelOrder('DO-0146', 'Đặt trùng'))?.status, 'shipping');
});

test('đơn mẫu đủ trạng thái, hạn đổi trả là 7 ngày từ khi nhận', () => {
  const now = new Date(2026, 11, 25, 9);
  const orders = Object.fromEntries(sampleOrders(now).map((o) => [o.code, o]));
  assert.deepEqual(Object.values(orders).map((o) => [o.code, statusName(o), canCancel(o), canReturn(o, now)]), [
    ['DO-0120', 'Hoàn thành', false, false],
    ['DO-0131', 'Hoàn thành', false, true],
    ['DO-0134', 'Hoàn thành', false, true],
    ['DO-0145', 'Đang đóng gói', true, false],
    ['DO-0146', 'Đang giao', false, false],
    ['DO-0147', 'Hoàn hàng', false, false],
    ['DO-0148', 'Mới', true, false],
  ]);
  assert.deepEqual([orders['DO-0131'].total, orders['DO-0145'].total, orders['DO-0148'].total], [608_000, 1_007_000, 369_000]);
  // Nhận 22/12 thì đổi trả được tới hết 29/12.
  assert.equal(noteOf(orders['DO-0131'], now).text, 'Đổi hoặc trả được đến hết 29/12/2026.');
  assert.ok(canReturn(orders['DO-0131'], new Date(2026, 11, 29, 23, 59)));
  assert.ok(!canReturn(orders['DO-0131'], new Date(2026, 11, 30, 0, 0)));
  assert.equal(noteOf(orders['DO-0146'], now).text, 'Dự kiến tới trong ngày 25/12. Chuẩn bị 1.007.000đ khi nhận.');
  assert.deepEqual(stepsOf(orders['DO-0147']).at(-1), { label: 'Giao 2 lần không gặp, hàng về kho', time: '24/12, 18:40', state: 'failed' });
  assert.deepEqual(stepsOf(orders['DO-0148']).map((s) => s.state), ['done', 'todo', 'todo', 'todo']);
});

test('chia tiền giảm cho từng món làm tròn 100đ và cộng lại đúng tổng', () => {
  assert.deepEqual(paidPerLine([{ price: 459_000, qty: 1 }, { price: 199_000, qty: 1 }], 50_000), [424_100, 183_900]);
  // Áo 349.000 + Kem 289.000 giảm thẳng 50.000: áo được chia 27.400 (R-06).
  assert.deepEqual(paidPerLine([{ price: 349_000, qty: 1 }, { price: 289_000, qty: 1 }], 50_000), [321_600, 266_400]);
  assert.deepEqual(paidPerLine([{ price: 99_000, qty: 2 }], 0), [198_000]);
});
