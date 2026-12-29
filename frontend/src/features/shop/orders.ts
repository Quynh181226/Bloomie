import { money } from '../../lib/format.ts';
import { clock, dayMonth, deliveryDays } from './rules.ts';
import { SITE } from './shelf.ts';
import type { Order, OrderStatus } from './types.ts';

/** "do 149", "0149" hay "DO0149" đều là DO-0149. */
export function cleanCode(text: string) {
  const digits = text.trim().toUpperCase().match(/^(?:DO)?[\s-]*(\d{1,8})$/)?.[1];
  return digits ? `DO-${digits.padStart(4, '0')}` : text.trim().toUpperCase();
}

/** Chọn chuyển khoản mà cửa hàng chưa nhận được tiền, nên chưa giữ hàng (BR-45). */
export const awaitsMoney = (order: Order) => order.status === 'new' && order.payment === 'transfer' && !order.paidAt;

/** Khách tự hủy được tới trước khi giao đi (BR-45). */
export const canCancel = (order: Order) => order.status === 'new' || order.status === 'packing';

/** Ngày cuối còn đổi trả được. Đơn chưa nhận thì không có. */
export function returnUntil(order: Order) {
  if (order.status !== 'completed' || !order.times.completed) return null;
  const day = new Date(order.times.completed);
  // Tính từ ngày nhận hàng (BR-05).
  day.setDate(day.getDate() + SITE.refundDays);
  day.setHours(23, 59, 59, 999);
  return day;
}
export const canReturn = (order: Order, now: Date) => (returnUntil(order)?.getTime() ?? 0) >= now.getTime();

export const CANCEL_REASONS = ['Đổi ý, chưa cần nữa', 'Muốn đổi size, màu hoặc địa chỉ', 'Đặt trùng', 'Lý do khác'];

export type Step = { label: string; time?: string; state: 'done' | 'todo' | 'failed' };

const fullDate = (date: Date) => `${dayMonth(date)}/${date.getFullYear()}`;
const NAMES: Record<OrderStatus, string> = {
  new: 'Mới', packing: 'Đang đóng gói', shipping: 'Đang giao', completed: 'Hoàn thành', returned: 'Hoàn hàng', cancelled: 'Đã hủy',
};
const STEPS: [OrderStatus, string][] = [['new', 'Đã đặt'], ['packing', 'Đang đóng gói'], ['shipping', 'Đang giao'], ['completed', 'Đã nhận hàng']];

export const statusName = (order: Order) => (awaitsMoney(order) ? 'Chờ chuyển khoản' : NAMES[order.status]);

function cancelText({ soldOut, cancelReason }: Order) {
  if (soldOut) return `Đã hủy: ${soldOut} vừa hết hàng`;
  if (!cancelReason || cancelReason === 'Lý do khác') return 'Đã hủy';
  return `Đã hủy: ${cancelReason[0].toLowerCase()}${cancelReason.slice(1)}`;
}

/** Các mốc của đơn. Đơn hủy hoặc giao không được thì dừng ở mốc đỏ. */
export function stepsOf(order: Order): Step[] {
  const times = { ...order.times, new: order.createdAt };
  const step = ([status, label]: [OrderStatus, string]): Step => {
    const at = times[status];
    if (!at) return { label, state: 'todo' };
    const date = new Date(at);
    return { label, time: `${dayMonth(date)}, ${clock(date)}`, state: 'done' };
  };
  if (order.status !== 'cancelled' && order.status !== 'returned') return STEPS.map(step);
  const label = order.status === 'cancelled' ? cancelText(order) : 'Giao 2 lần không gặp, hàng về kho';
  return [...STEPS.filter(([status]) => times[status]).map(step), { ...step([order.status, label]), state: 'failed' }];
}

export type OrderNote = { tone: 'info' | 'good' | 'warn' | 'bad'; text: string };

/** Câu quan trọng nhất về đơn lúc này. */
export function noteOf(order: Order, now: Date): OrderNote {
  const refund = order.refundedAt
    ? `Đã hoàn ${money(order.total)} ngày ${dayMonth(new Date(order.refundedAt))}.`
    : `Hoàn đủ ${money(order.total)} trong 1 – 3 ngày làm việc.`;
  switch (order.status) {
    case 'new':
      return awaitsMoney(order)
        ? { tone: 'warn', text: 'Bloomie chưa nhận được tiền nên chưa giữ hàng cho đơn này.' }
        : { tone: 'info', text: 'Bloomie đã giữ hàng cho bạn. Hủy được tới trước khi giao đi.' };
    case 'packing':
      return { tone: 'info', text: 'Đơn đang được đóng gói. Vẫn hủy được tới trước khi giao đi.' };
    case 'shipping': {
      const day = new Date(order.createdAt);
      day.setDate(day.getDate() + deliveryDays(order.receiver.province)[1]);
      const cash = order.payment === 'cod' ? ` Chuẩn bị ${money(order.total)} khi nhận.` : '';
      return { tone: 'info', text: `Dự kiến tới trong ngày ${dayMonth(day)}.${cash}` };
    }
    case 'completed': {
      const until = fullDate(returnUntil(order)!);
      return canReturn(order, now)
        ? { tone: 'good', text: `Đổi hoặc trả được đến hết ${until}.` }
        : { tone: 'info', text: `Hạn đổi trả của đơn này đã hết ngày ${until}.` };
    }
    case 'returned':
      return { tone: 'bad', text: 'Đơn vị giao không gặp được bạn sau 2 lần.' };
    case 'cancelled': {
      if (order.soldOut) return { tone: 'info', text: `${order.soldOut} vừa hết hàng nên đơn đã hủy. ${refund}` };
      const at = clock(new Date(order.times.cancelled!));
      return { tone: 'info', text: `Đơn đã hủy lúc ${at}. ${order.paidAt ? refund : 'Bạn chưa trả tiền nên không cần hoàn.'}` };
    }
  }
}

/** Dòng nhỏ dưới Tổng cộng: tiền đã thu hay chưa. */
export function paymentText(order: Order) {
  if (order.payment === 'transfer') {
    if (order.paidAt) return order.status === 'cancelled' ? (order.refundedAt ? 'Cửa hàng đã hoàn tiền' : 'Đã chuyển khoản, đang chờ hoàn tiền') : 'Đã chuyển khoản';
    return order.status === 'cancelled' ? 'Chưa thu tiền' : 'Chờ chuyển khoản';
  }
  if (order.status === 'completed') return `Đã trả ${money(order.total)} khi nhận hàng`;
  return order.status === 'cancelled' || order.status === 'returned' ? 'Chưa thu tiền' : 'Trả tiền khi nhận hàng (COD)';
}
