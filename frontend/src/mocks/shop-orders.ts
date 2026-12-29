import { totalsOf } from '../features/shop/rules.ts';
import type { Order, OrderItem, Receiver, ReturnTicket, ShopState, StoreBill } from '../features/shop/types.ts';
import { PRODUCTS } from './shop.ts';

/**
 * ĐƠN GIẢ để xem đủ các trạng thái, vì chưa có ai ở cửa hàng bấm đóng gói, giao hay duyệt đổi trả.
 * Mọi đơn dùng số 0934 000 512, cũng là số của tài khoản mẫu. Ngày tính lùi từ hôm nay.
 */
const RECEIVER: Receiver = { name: 'Mai Lan', phone: '0934000512', province: 'Hà Nội', ward: 'Thanh Xuân', street: '12 Nguyễn Trãi', note: '' };
const CARRIER = { name: 'Giao Nhanh Mẫu', code: 'VD-88213522' };

const item = (slug: string, variant: string, qty = 1): OrderItem => {
  const { name, price } = PRODUCTS.find((p) => p.slug === slug)!;
  return { slug, variant, qty, name, price };
};
const SHIRT = item('ao-so-mi-linen', 'Trắng / M');
const DRESS = item('vay-hoa-midi', 'Hồng / S');
const LIPSTICK = item('son-li', '02 Đỏ gạch');
const SUNSCREEN = item('kem-chong-nang', '');
const THREE = [SHIRT, item('tui-deo-cheo-ban-nguyet', 'Xanh rêu'), LIPSTICK];
const FOUR = [SHIRT, DRESS, LIPSTICK, SUNSCREEN];

/** Mốc giờ tính lùi từ hôm nay. */
const clockFrom = (now: Date) => (daysAgo: number, time: string) => {
  const [hour, minute] = time.split(':').map(Number);
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, minute).toISOString();
};

export function sampleOrders(now: Date): Order[] {
  const at = clockFrom(now);
  const order = (code: string, items: OrderItem[], rest: Pick<Order, 'createdAt' | 'status' | 'times'> & Partial<Order>, off = 0): Order => ({
    code, items, receiver: RECEIVER, payment: 'cod', codes: off ? ['BLOOM50'] : [], ...(off ? { min: 500_000 } : {}),
    ...totalsOf(items, off ? [{ code: 'BLOOM50', label: '', kind: 'money', off }] : [], RECEIVER.province),
    shipping: totalsOf(items, [], RECEIVER.province).shipping ?? 0,
    ...rest,
  });
  return [
    order('DO-0120', [SHIRT, LIPSTICK], {
      createdAt: at(24, '09:05'), status: 'completed', carrier: CARRIER,
      times: { packing: at(24, '15:00'), shipping: at(23, '08:30'), completed: at(22, '16:20') },
    }),
    order('DO-0131', [DRESS, LIPSTICK], {
      createdAt: at(5, '10:15'), status: 'completed', payment: 'transfer', paidAt: at(5, '10:20'), carrier: CARRIER,
      times: { packing: at(5, '10:20'), shipping: at(4, '08:30'), completed: at(3, '15:10') },
    }, 50_000),
    order('DO-0134', FOUR, {
      createdAt: at(6, '11:30'), status: 'completed', carrier: CARRIER,
      times: { packing: at(6, '15:00'), shipping: at(5, '08:30'), completed: at(4, '10:40') },
    }),
    order('DO-0145', THREE, { createdAt: at(1, '10:15'), status: 'packing', payment: 'transfer', paidAt: at(1, '10:20'), times: { packing: at(1, '10:20') } }),
    order('DO-0146', THREE, {
      createdAt: at(2, '10:15'), status: 'shipping', carrier: CARRIER, times: { packing: at(2, '14:20'), shipping: at(1, '08:30') },
    }),
    order('DO-0147', THREE, {
      createdAt: at(4, '10:15'), status: 'returned', carrier: CARRIER,
      times: { packing: at(4, '14:20'), shipping: at(3, '08:30'), returned: at(1, '18:40') },
    }),
    order('DO-0148', [SHIRT], { createdAt: at(1, '09:40'), status: 'new', times: {} }),
  ];
}

/** Mỗi phiếu một trạng thái khách hay gặp. Phiếu mới gửi thì ở Chờ duyệt vì chưa có trang duyệt nối vào. */
export function sampleReturns(now: Date): ReturnTicket[] {
  const at = clockFrom(now);
  const bank = { name: 'Ngân hàng mẫu', owner: 'MAI LAN', last4: '4471' };
  const ticket = (code: string, line: number, rest: Pick<ReturnTicket, 'status' | 'times' | 'reason'> & Partial<ReturnTicket>): ReturnTicket => ({
    code, kind: 'refund', order: 'DO-0134', createdAt: at(3, '14:20'), items: [{ ...FOUR[line], line }], photos: [], way: 'store', amount: FOUR[line].price, bank, ...rest,
  });
  return [
    ticket('TH-0035', 0, {
      order: 'DO-0120', createdAt: at(20, '09:10'), status: 'done', reason: 'fit', transaction: 'FT26358 04417',
      times: { waiting: at(20, '11:00'), checking: at(19, '18:40'), paying: at(19, '18:55'), done: at(18, '10:15') },
    }),
    ticket('TH-0036', 2, {
      status: 'rejected', reason: 'mind', times: { rejected: at(3, '17:05') }, note: 'son đã mở nắp, không còn niêm phong.',
    }),
    ticket('TH-0037', 3, { status: 'info', reason: 'defect', times: { info: at(2, '09:30') }, note: 'chụp rõ chỗ vòi bị hỏng.' }),
    ticket('TH-0038', 1, { status: 'waiting', reason: 'fit', times: { waiting: at(3, '16:20') } }),
    ticket('DH-0020', 0, {
      kind: 'exchange', status: 'waiting', reason: 'fit', amount: 0, bank: undefined, times: { waiting: at(3, '16:25') },
      items: [{ ...SHIRT, line: 0, to: { ...SHIRT, variant: 'Trắng / L' } }],
    }),
  ];
}

/** Hóa đơn mua tại cửa hàng có đọc số điện thoại, theo Figma S-31. */
export function sampleBills(now: Date): StoreBill[] {
  const at = clockFrom(now);
  const bill = (code: string, createdAt: string, items: OrderItem[]): StoreBill => ({
    code, createdAt, phone: RECEIVER.phone, items, total: items.reduce((sum, i) => sum + i.price * i.qty, 0), paidBy: 'Tiền mặt',
  });
  return [
    bill('HD-0987', at(44, '10:05'), [item('kem-chong-nang', '', 2)]),
    bill('HD-1102', at(23, '17:20'), [item('vay-hoa-midi', 'Hồng / M'), LIPSTICK]),
  ];
}

export const sampleShop = (now: Date): ShopState => ({
  orders: sampleOrders(now), returns: sampleReturns(now), bills: sampleBills(now), reviews: [], taken: {},
});
