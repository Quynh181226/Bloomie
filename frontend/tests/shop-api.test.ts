import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';

import { createLiveShop, sameShelf, shelfFrom, type ShopStores } from '../src/features/shop/api-service.ts';
import type { ServerProduct, ServerSite } from '../src/features/shop/shelf.ts';
import type { Booking, Customer, ShopState } from '../src/features/shop/types.ts';
import { ApiError, createApi } from '../src/lib/api.ts';
import { fakeGateway, memoryVault, type Seen } from './server.ts';

const cell = <T>(value: T) => ({ get: () => value, set: (next: T) => void (value = next), subscribe: () => () => {}, use: () => value });

async function connect(t: TestContext, answer: (seen: Seen) => [number, object?]) {
  const gateway = await fakeGateway(t, answer);
  const stores: ShopStores = {
    shop: cell<ShopState>({ taken: {}, orders: [], returns: [], reviews: [] } as unknown as ShopState),
    customers: cell<Customer[]>([]), session: cell(''), bookings: cell<Booking[]>([]), token: cell(''),
    opened: cell<Record<string, string>>({}), slots: cell<Record<string, Record<string, string[]>>>({}),
  } as never;
  const api = createApi(gateway.url, memoryVault());
  return { live: createLiveShop(api, stores, { site: SITE, products: [SHIRT] }), stores, api, seen: gateway.seen };
}
const at = (route: string) => route.replace(' ', ' /api/commerce/v1/shop/');

const SHIRT: ServerProduct = {
  slug: 'ao-so-mi-linen', name: 'Áo sơ mi linen', brand: 'Linen Nhà', industry: 'FASHION', price: 349_000, was: 420_000, isNew: true, reviewsOn: true,
  description: 'Vải mát.', details: { kind: 'Áo sơ mi', art: 'shirt' }, expiry: null, photos: ['p1'],
  variants: [
    { id: 'v1', color: 'Trắng', size: 'M', volume: null, price: 349_000, left: 3 },
    { id: 'v2', color: 'Be', size: 'L', volume: null, price: 379_000, left: 0 },
  ],
  reviews: [{ name: 'Thu Trang', date: '2026-12-20', stars: 4, variant: 'Trắng / M', text: null, photos: [], reply: 'Cảm ơn bạn.' }],
};
const SITE: ServerSite = {
  name: 'Bloomie', refundDays: 7, exchangeDays: 7, popular: ['ao-so-mi-linen'], home: null,
  stores: [{ id: 's1', name: 'Cửa hàng 1', kind: 'STORE', address: 'Số 12 đường Mẫu 1, Hà Nội' }, { id: 'k', name: 'Kho tổng', kind: 'WAREHOUSE', address: null }],
  rules: { capitalFee: 20_000, otherFee: 35_000, freeFrom: 500_000, nationwide: true, cod: true, transfer: false, replyHours: 24, reopenAt: null },
  promos: [{ code: 'GIAM10', label: 'giảm 10%', kind: 'DISCOUNT', percent: 10, amount: null, minOrder: 500_000, industries: ['COSMETIC'] }],
};
const ORDER = {
  code: 'DO-0150', createdAt: '2026-12-25T02:00:00Z', payment: 'COD', status: 'NEW', paidAt: null, cancelReason: null, carrier: null,
  receiver: { name: 'Mai Lan', phone: '0934000512', province: 'Hà Nội', ward: 'Cầu Giấy', street: 'số 8', note: null },
  items: [{ slug: 'ao-so-mi-linen', variant: 'Trắng / M', name: 'Áo sơ mi linen', qty: 1, price: 349_000, paid: 349_000, reviewed: false }],
  codes: [], subtotal: 349_000, discount: 0, shipping: 20_000, total: 369_000, min: null, soldOut: null, refundedAt: null, events: [{ status: 'NEW', at: '2026-12-25T02:00:00Z' }],
};
const DRAFT = {
  lines: [{ slug: 'ao-so-mi-linen', variant: 'Trắng / M', qty: 1 }], codes: [], payment: 'cod' as const, total: 369_000,
  receiver: { name: 'Mai Lan', phone: '0934000512', province: 'Hà Nội', ward: 'Cầu Giấy', street: 'số 8', note: '' },
};

test('hàng của server thành món trên kệ: giá riêng từng lựa chọn, ảnh thật, trả lời của cửa hàng', async (t) => {
  const { api } = await connect(t, () => [500]);
  const shelf = shelfFrom({ site: SITE, products: [SHIRT, { ...SHIRT, slug: 'chua-co-hang', variants: [] }] }, api);
  assert.equal(shelf.products.length, 1, 'món chưa có lựa chọn nào thì không bày');
  const [p] = shelf.products;
  assert.deepEqual([p.department, p.brand, p.price, p.was, p.options?.values], ['fashion', 'Linen Nhà', 349_000, 420_000, ['M', 'L']]);
  assert.deepEqual(p.prices, { 'Be / L': 379_000 });
  assert.deepEqual(p.stock, { 'Trắng / M': 3, 'Be / L': 0 });
  assert.match(p.photos![0], /\/api\/commerce\/v1\/shop\/photos\/p1$/);
  assert.deepEqual([p.rating, p.reviews[0].date, p.reviews[0].reply], [4, '20/12/2026', 'Cảm ơn bạn.']);
  assert.deepEqual(shelf.stores, [{ id: 's1', name: 'Cửa hàng 1', street: 'số 12 đường Mẫu 1' }], 'kho không hiện cho khách');
  assert.deepEqual(shelf.promos[0], { code: 'GIAM10', label: 'giảm 10%', kind: 'money', off: 0, percent: 10, min: 500_000, departments: ['beauty'] });
  assert.deepEqual([shelf.best, shelf.site!.transfer, shelf.fees!.freeFrom], [['ao-so-mi-linen'], false, 500_000]);
});

test('chỉ khác số còn thì không phải dựng lại màn, khác giá thì phải', () => {
  const now = { site: SITE, products: [SHIRT] };
  const sold = { site: SITE, products: [{ ...SHIRT, variants: SHIRT.variants.map((v) => ({ ...v, left: 1 })) }] };
  assert.equal(sameShelf(now, sold), true);
  assert.equal(sameShelf(now, { site: SITE, products: [{ ...SHIRT, price: 1 }] }), false);
  assert.equal(sameShelf(null, now), false);
});

test('mạng rớt rồi đặt lại đúng đơn đó thì dùng lại mã yêu cầu, đặt xong thì đổi mã mới', async (t) => {
  let calls = 0;
  const { live, stores, seen } = await connect(t, ({ route }) => {
    if (route === at('GET stock')) return [200, { v1: 2 }];
    return ++calls === 1 ? [503] : [200, ORDER];
  });
  assert.ok('error' in (await live.shopService.placeOrder(DRAFT)));
  const again = await live.shopService.placeOrder(DRAFT);
  assert.ok('order' in again && again.order.status === 'new' && again.order.total === 369_000);
  await live.shopService.placeOrder(DRAFT);
  const ids = seen.filter((s) => s.route === at('POST orders')).map((s) => s.body!.requestId);
  assert.equal(ids[0], ids[1]);
  assert.notEqual(ids[1], ids[2]);
  assert.equal(stores.shop.get().orders.length, 1);
});

test('server báo hết hàng hoặc đổi giá thì màn đặt hàng biết là chuyện gì', async (t) => {
  let body: object = { code: 'SOLD_OUT', detail: 'Hết', slug: 'ao-so-mi-linen', variant: 'Trắng / M', left: 1 };
  const { live, stores } = await connect(t, ({ route }) => (route === at('GET stock') ? [200, { v1: 1, v2: 0 }] : [409, body]));
  assert.deepEqual(await live.shopService.placeOrder(DRAFT), { soldOut: { slug: 'ao-so-mi-linen', variant: 'Trắng / M', qty: 1 } });
  assert.equal(stores.shop.get().taken['ao-so-mi-linen|Trắng / M'], 2, 'lúc mở trang còn 3, giờ còn 1');
  body = { code: 'PRICE_CHANGED', detail: 'Giá vừa đổi.' };
  assert.deepEqual(await live.shopService.placeOrder(DRAFT), { error: 'Giá vừa đổi.', changed: true });
});

test('đăng nhập thì lấy đơn và lịch hẹn của mình, các lần gọi sau kèm phiên khách', async (t) => {
  const me = {
    profile: { email: 'lan@example.com', name: 'Mai Lan', phone: null, addresses: [], favorites: [], size: null, shoe: null, skin: null, news: false },
    orders: [ORDER], returns: [], bookings: [{ id: 'b1', kind: 'SKIN', store: 's1', date: '2026-12-27', time: '10:00:00', name: 'Mai Lan', phone: '0934000512', note: null, status: 'BOOKED' }],
  };
  const { live, stores, seen } = await connect(t, ({ route }) => {
    if (route === at('POST auth/sign-in')) return [200, { token: 'khach-1' }];
    return route === at('GET me') ? [200, me] : [200, {}];
  });
  assert.deepEqual(await live.customerService.signIn('lan@example.com', 'x'), { ok: true });
  assert.equal(stores.session.get(), 'lan@example.com');
  assert.equal(stores.shop.get().orders[0].owner, 'lan@example.com');
  assert.deepEqual([stores.bookings.get()[0].kind, stores.bookings.get()[0].time], ['skin', '10:00']);
  assert.equal(seen.find((s) => s.route === at('GET me'))!.headers['x-customer-token'], 'khach-1');
  live.signOut();
  assert.deepEqual([stores.token.get(), stores.session.get(), stores.shop.get().orders.length], ['', '', 0]);
});

test('sai mật khẩu nhiều lần thì có giờ mở lại, phiên hết hạn thì về trạng thái chưa đăng nhập', async (t) => {
  const { live, stores } = await connect(t, ({ route }) =>
    route === at('POST auth/sign-in') ? [401, { code: 'LOGIN_WRONG', detail: 'Sai', until: '2026-12-25T03:00:00Z' }] : [401, { code: 'SIGNED_OUT', detail: 'Hết phiên' }]);
  assert.deepEqual(await live.customerService.signIn('lan@example.com', 'x'), { ok: false, until: new Date('2026-12-25T03:00:00Z') });
  stores.token.set('cu');
  await live.loadCustomer();
  assert.equal(stores.token.get(), '');
});

test('tra cứu sai thì trả về không thấy, dò quá nhiều thì báo câu của server', async (t) => {
  let answer: [number, object] = [404, { code: 'ORDER_NOT_FOUND', detail: 'Không thấy' }];
  const { live } = await connect(t, () => answer);
  assert.equal(await live.shopService.findOrder('DO-0150', '0900000000'), null);
  answer = [429, { code: 'TOO_MANY_ATTEMPTS', detail: 'Thử lại sau 1 giờ.' }];
  await assert.rejects(live.shopService.findOrder('DO-0150', '0900000000'), (e) => e instanceof ApiError && e.message === 'Thử lại sau 1 giờ.');
});
