import { clock, dayMonth, paidPerLine } from './rules.ts';
import { SITE } from './shelf.ts';
import type { Order, OrderItem, ReturnReason, ReturnStatus, ReturnTicket } from './types.ts';

/** Một dòng hóa đơn. `paid` là tiền thật đã trả cho cả dòng, sau mọi khoản giảm. */
export type BillLine = {
  price: number;
  qty: number;
  paid: number;
  /** Giảm riêng của dòng, không phụ thuộc món khác. */
  off?: number;
  /** Mua hai, cái thứ hai nửa giá. */
  pair?: boolean;
};
export type Bill = {
  lines: BillLine[];
  /** Tiền hàng tối thiểu để mã giảm cả đơn còn hiệu lực. */
  min?: number;
  /** Giá món quà khách đang giữ. */
  gift?: number;
};
export type Back = { line: number; qty: number; fault?: boolean };

const to100 = (amount: number) => Math.round(amount / 100) * 100;
const sum = (list: number[]) => list.reduce((all, n) => all + n, 0);

/**
 * Tiền hoàn = tiền đã trả cả hóa đơn − tiền của phần khách giữ lại (BR-37).
 * `backs` gồm mọi món đã trả, kể cả các lần trước.
 */
export function refundOf({ lines, min = 0, gift = 0 }: Bill, backs: Back[]) {
  const back = (line: number, fault?: boolean) => sum(backs.filter((b) => b.line === line && (!fault || b.fault)).map((b) => b.qty));
  /** Giá của `qty` món khi chưa trừ mã giảm cả đơn. */
  const priceOf = ({ price, qty: all, off = 0, pair }: BillLine, qty: number) =>
    pair ? price * (qty - Math.floor(qty / 2) / 2) : price * qty - (off * qty) / all;
  // Hàng lỗi không phải do khách, nên vẫn tính vào mức của mã như chưa trả.
  const rows = lines.map((line, i) => {
    const left = line.qty - back(i);
    return { line, left, counted: left + back(i, true) };
  });
  const changedMind = backs.some((b) => !b.fault && b.qty > 0);
  const lostPromo = changedMind && sum(rows.map(({ line, counted }) => priceOf(line, counted))) < min;
  const kept = rows.map(({ line, left, counted }) => {
    if (left === 0) return 0;
    const share = priceOf(line, line.qty) - line.paid;
    const off = lostPromo ? 0 : left === line.qty ? share : to100((share * left) / line.qty);
    return (priceOf(line, counted) * left) / counted - off;
  });
  const paid = sum(lines.map((line) => line.paid));
  const giftKept = changedMind ? gift : 0;
  return { paid, kept, lostPromo, giftKept, amount: Math.min(paid, Math.max(0, Math.round(paid - sum(kept) - giftKept))) };
}

/** Lý do trên phiếu, theo cột `reason` của `sales_return`. */
export const REASONS: { value: ReturnReason; label: string }[] = [
  { value: 'fit', label: 'Không vừa size' },
  { value: 'mind', label: 'Đổi ý, không hợp' },
  { value: 'defect', label: 'Hàng lỗi, hỏng' },
  { value: 'wrong', label: 'Giao nhầm món' },
];
export const reasonName = (reason: ReturnReason) => REASONS.find((r) => r.value === reason)!.label;
/** Lỗi của cửa hàng: hoàn đúng số đã trả, cửa hàng chịu phí gửi. */
export const isFault = (reason: ReturnReason) => reason === 'defect' || reason === 'wrong';

/** Phiếu bị từ chối hoặc đã hủy thì mở khóa món. */
export const isActive = ({ status }: ReturnTicket) => status !== 'rejected' && status !== 'cancelled';
export const isOpen = (ticket: ReturnTicket) => isActive(ticket) && ticket.status !== 'done';

const ofOrder = (order: Order, tickets: ReturnTicket[]) => tickets.filter((t) => t.order === order.code && isActive(t));

/** Số món của từng dòng chưa nằm trong phiếu nào (R-16). */
export const leftToReturn = (order: Order, tickets: ReturnTicket[]) =>
  order.items.map((item, line) => item.qty - sum(ofOrder(order, tickets).flatMap((t) => t.items.filter((i) => i.line === line).map((i) => i.qty))));

/** Tiền thật đã trả cho từng dòng. */
export const paidOf = ({ items, discount }: Order) => {
  const split = paidPerLine(items, discount);
  return items.map(({ paid }, i) => paid ?? split[i]);
};

export type Picked = { line: number; qty: number };

/** Tiền hoàn của lần trả này, đã trừ các phiếu trước của cùng đơn. */
export function refundFor(order: Order, tickets: ReturnTicket[], picked: Picked[], reason: ReturnReason) {
  const paid = paidOf(order);
  const before = ofOrder(order, tickets).filter((t) => t.kind === 'refund');
  const backs: Back[] = [
    ...before.flatMap((t) => t.items.map(({ line, qty }) => ({ line, qty, fault: isFault(t.reason) }))),
    ...picked.map((p) => ({ ...p, fault: isFault(reason) })),
  ];
  const result = refundOf({ lines: order.items.map(({ price, qty }, i) => ({ price, qty, paid: paid[i] })), min: order.min }, backs);
  const earlier = sum(before.map((t) => t.amount));
  return { ...result, earlier, amount: Math.max(0, result.amount - earlier) };
}

/** Đổi sang món khác: dương là khách trả thêm, âm là cửa hàng hoàn. Rẻ hơn một nửa thì phải trả hàng rồi mua mới. */
export function swapOf(price: number, next: number, qty = 1) {
  return { diff: (next - price) * qty, tooCheap: next < price / 2 };
}

/** Hàng hóa có điều kiện riêng khi đổi ý (BR-05). */
export const conditionOf = (department?: string, kind = '') =>
  department === 'beauty' ? 'Mỹ phẩm chỉ nhận khi chưa mở nắp.' : /bông tai/i.test(kind) ? 'Bông tai chỉ nhận khi chưa đeo.' : null;

const NAMES: Record<ReturnStatus, string> = {
  pending: 'Chờ duyệt', info: 'Chờ bổ sung', waiting: 'Chờ hàng về', checking: 'Đang kiểm hàng',
  paying: 'Chờ hoàn tiền', done: 'Hoàn tất', rejected: 'Từ chối', cancelled: 'Đã hủy',
};
export const ticketStatus = ({ status, kind }: ReturnTicket) => (status === 'waiting' && kind === 'exchange' ? 'Đã duyệt' : NAMES[status]);
export const ticketName = ({ kind, code }: ReturnTicket) => `Phiếu ${kind === 'refund' ? 'trả' : 'đổi'} ${code}`;

/** Khách rút yêu cầu được tới trước khi hàng tới cửa hàng (SM-13 dòng 8). */
export const canCancelTicket = ({ status }: ReturnTicket) => status === 'pending' || status === 'info' || status === 'waiting';

const after = (iso: string, days: number) => {
  const date = new Date(iso);
  date.setDate(date.getDate() + days);
  return date;
};
/** Giữ phiếu đã duyệt 7 ngày. Số ngày là GIẢ ĐỊNH theo Figma S-35, chờ PO chốt. */
export const bringBy = (ticket: ReturnTicket) => after(ticket.times.waiting ?? ticket.createdAt, 7);

/** Hạn cửa hàng trả lời, theo W-36. */
const replyBy = ({ createdAt }: ReturnTicket) => new Date(new Date(createdAt).getTime() + SITE.replyHours * 3_600_000);

const at = (iso?: string) => (iso ? `${dayMonth(new Date(iso))} lúc ${clock(new Date(iso))}` : undefined);

export type TicketStep = { label: string; note?: string; state: 'done' | 'now' | 'todo' | 'failed' };

export function ticketSteps(ticket: ReturnTicket): TicketStep[] {
  const { times, status, kind, way, code, bank, amount } = ticket;
  const go = way === 'store' ? 'Mang hàng tới cửa hàng' : 'Gửi hàng qua đơn vị giao';
  const last = kind === 'exchange' ? 'Nhận món mới' : `Hoàn tiền về tài khoản •••• ${bank?.last4}`;
  const steps: [ReturnStatus, done: string, todo: string, now?: string][] = [
    ['waiting', 'Cửa hàng đã duyệt', 'Cửa hàng duyệt', status === 'info' ? 'Chờ bạn gửi thêm ảnh' : `Trả lời trước ${clock(replyBy(ticket))} ngày ${dayMonth(replyBy(ticket))}`],
    ['checking', 'Đã nhận hàng', go, `Trước 22:30 ngày ${dayMonth(bringBy(ticket))}, ${way === 'store' ? 'đọc' : 'ghi lên gói hàng'} mã ${code}`],
    ['paying', 'Kiểm hàng xong', 'Kiểm hàng'],
    ['done', kind === 'exchange' ? 'Đã nhận món mới' : 'Đã hoàn tiền', last],
  ];
  const list: TicketStep[] = [{ label: 'Đã gửi yêu cầu', note: at(ticket.createdAt), state: 'done' }];
  for (const [key, done, todo, now] of steps) {
    // Đổi món ngang giá không có bước chờ hoàn tiền, nên kiểm xong là xong luôn.
    const time = times[key] ?? (key === 'paying' && !amount ? times.done : undefined);
    if (time) list.push({ label: done, note: key === 'paying' ? 'Đủ điều kiện nhận lại' : at(time), state: 'done' });
    else if (status === 'rejected' || status === 'cancelled') break;
    else list.push(list.at(-1)!.state === 'done' ? { label: todo, note: now, state: 'now' } : { label: todo, state: 'todo' });
  }
  if (status === 'rejected') list.push({ label: 'Cửa hàng từ chối', note: at(times.rejected), state: 'failed' });
  if (status === 'cancelled') list.push({ label: 'Bạn đã hủy yêu cầu', note: at(times.cancelled), state: 'failed' });
  return list;
}

const itemWord = (items: OrderItem[]) => (items.length === 1 ? items[0].name[0].toLowerCase() + items[0].name.slice(1) : 'hàng');

export function ticketNote(ticket: ReturnTicket): { tone: 'info' | 'good' | 'warn' | 'bad'; text: string } {
  const { status, code, way, note = '' } = ticket;
  const reply = replyBy(ticket);
  switch (status) {
    case 'pending': return { tone: 'info', text: `Cửa hàng trả lời trước ${clock(reply)} ngày ${dayMonth(reply)}.` };
    case 'info': return { tone: 'warn', text: `Cửa hàng cần thêm ảnh: ${note}` };
    case 'waiting': return {
      tone: 'good',
      text: way === 'store'
        ? `Mang ${itemWord(ticket.items)} tới cửa hàng trước hết ${dayMonth(bringBy(ticket))}, đọc mã ${code} tại quầy.`
        : `Gửi ${itemWord(ticket.items)} đi trước hết ${dayMonth(bringBy(ticket))}, ghi mã ${code} lên gói hàng.`,
    };
    case 'checking': return { tone: 'info', text: 'Cửa hàng đã nhận hàng và đang kiểm.' };
    case 'paying': if (ticket.bankWrong) return { tone: 'warn', text: 'Chưa chuyển tiền được vì tài khoản không đúng. Nhập lại giúp cửa hàng nhé.' };
      return { tone: 'good', text: 'Hàng đạt. Tiền về tài khoản trong 3 ngày làm việc.' };
    case 'done': return { tone: 'good', text: ticket.kind === 'refund' ? `Đã hoàn tiền ${at(ticket.times.done)}.` : `Đã đổi xong ${at(ticket.times.done)}.` };
    case 'rejected': return { tone: 'bad', text: `Lý do: ${note}` };
    case 'cancelled': return { tone: 'info', text: 'Bạn đã hủy yêu cầu này.' };
  }
}

/** Trạng thái trả hàng của đơn gốc, null khi chưa trả món nào. */
export function returnedState(order: Order, tickets: ReturnTicket[]) {
  const done = ofOrder(order, tickets).filter((t) => t.kind === 'refund' && t.status === 'done');
  if (!done.length) return null;
  const count = sum(done.flatMap((t) => t.items.map((i) => i.qty)));
  return { all: count === sum(order.items.map((i) => i.qty)), amount: sum(done.map((t) => t.amount)) };
}

export type BankForm = { bank: string; owner: string; account: string };

/** Thiếu ô nào thì chặn gửi và báo ô đó (R-17). */
export function checkBank({ bank, owner, account }: BankForm): Partial<BankForm> {
  const digits = account.replace(/[\s.-]/g, '');
  return {
    ...(bank ? {} : { bank: 'Chọn ngân hàng.' }),
    ...(owner.trim() ? {} : { owner: 'Nhập tên chủ tài khoản.' }),
    ...(/^\d{6,19}$/.test(digits) ? {} : { account: digits ? 'Số tài khoản gồm 6 đến 19 chữ số.' : 'Nhập số tài khoản.' }),
  };
}
