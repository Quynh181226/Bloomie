import { money } from '../../lib/format.ts';
import type { Role } from '../auth/types.ts';
import { plain } from '../products/rules.ts';
import { cleanPhone, clock, dayMonth } from '../shop/rules.ts';
import type { Industry } from '../shop/shelf.ts';
import type {
  AdminPromo, Board, BoardBooking, Destination, OrderStatus, PromoInput, ReturnReason, Ticket, TicketStatus, WebOrder, WebProduct, WebReview,
} from './types.ts';

export type Look = 'done' | 'off' | 'draft' | 'info' | 'wait' | 'bad';
type Roles = Role[];
const DAY = 86_400_000;

// ───────── Quyền (DOC-16). Server vẫn kiểm mỗi lần gọi (Q1). ─────────

export const isBoss = (roles: Roles) => roles.includes('owner') || roles.includes('manager');
/** Dòng 27 → 30: đơn website do người được gán Kho tổng xử lý, Chủ chỉ xem. */
export const canWorkOrders = (user: { roles: Roles; places: { kind: string }[] }) =>
  (user.roles.includes('manager') || user.roles.includes('staff')) && user.places.some((p) => p.kind === 'warehouse');
export const canSeeOrders = (user: { roles: Roles; places: { kind: string }[] }) => user.roles.includes('owner') || canWorkOrders(user);

// ───────── Đơn website (W-20, SM-01) ─────────

/** Cần hoàn và Chờ tiền không phải trạng thái riêng của đơn, tách ra để người làm biết việc kế tiếp. */
export type OrderState = OrderStatus | 'REFUND' | 'WAITING';
export const stateOf = (o: WebOrder): OrderState =>
  o.refundDue ? 'REFUND' : o.status === 'NEW' && o.payment === 'TRANSFER' && !o.paidAt ? 'WAITING' : o.status;

export const ORDER_LOOK: Record<OrderState, { label: string; kind: Look }> = {
  REFUND: { label: 'Cần hoàn', kind: 'bad' },
  WAITING: { label: 'Chờ tiền', kind: 'wait' },
  NEW: { label: 'Mới', kind: 'info' },
  PACKING: { label: 'Đóng gói', kind: 'wait' },
  SHIPPING: { label: 'Đang giao', kind: 'info' },
  COMPLETED: { label: 'Hoàn thành', kind: 'done' },
  RETURNED: { label: 'Hoàn hàng', kind: 'wait' },
  CANCELLED: { label: 'Đã hủy', kind: 'off' },
};
export const ORDER_TABS: { value: OrderStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' }, { value: 'NEW', label: 'Mới' }, { value: 'PACKING', label: 'Đóng gói' }, { value: 'SHIPPING', label: 'Đang giao' },
  { value: 'COMPLETED', label: 'Hoàn thành' }, { value: 'RETURNED', label: 'Hoàn hàng' }, { value: 'CANCELLED', label: 'Đã hủy' },
];

export type NextStep = { step: 'refund' | 'paid' | 'pack' | 'ship' | 'result' | 'restock'; label: string };
export function nextStep(o: WebOrder): NextStep | null {
  switch (stateOf(o)) {
    case 'REFUND': return { step: 'refund', label: 'Đã hoàn tiền' };
    case 'WAITING': return { step: 'paid', label: 'Đã nhận tiền' };
    case 'NEW': return { step: 'pack', label: 'Đóng gói' };
    case 'PACKING': return { step: 'ship', label: 'Giao hàng' };
    case 'SHIPPING': return { step: 'result', label: 'Kết quả giao' };
    case 'RETURNED': return o.restockedAt ? null : { step: 'restock', label: 'Nhập hoàn' };
    default: return null;
  }
}
export const canCancelOrder = (o: WebOrder) => o.status === 'NEW' || o.status === 'PACKING';

export type OrderFilter = { text: string; status: OrderStatus | 'ALL'; days: number };
export function findOrders(orders: WebOrder[], { text, status, days }: OrderFilter, now: Date) {
  const typed = plain(text);
  const digits = cleanPhone(text);
  const from = days ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1).getTime() : 0;
  return orders.filter(
    (o) =>
      (status === 'ALL' || o.status === status) && new Date(o.createdAt).getTime() >= from &&
      (!typed || plain(`${o.code} ${o.receiver.name} ${o.carrier?.code ?? ''}`).includes(typed) || (/^\d{3,}$/.test(digits) && `${o.receiver.phone} ${o.code}`.includes(digits))),
  );
}

export type Say = { look: 'info' | 'warn' | 'done'; text: string };
export function orderNote(o: WebOrder): Say {
  switch (stateOf(o)) {
    case 'REFUND': return { look: 'warn', text: `Khách đã trả ${money(o.total)}. Gọi khách xin số tài khoản, chuyển trả rồi bấm Đã hoàn tiền.` };
    case 'WAITING': return { look: 'warn', text: 'Chờ khách chuyển khoản. Nhận được tiền mới giữ hàng.' };
    case 'NEW': return { look: 'info', text: 'Đã giữ hàng cho đơn này. Lấy hàng và đóng gói nhé.' };
    case 'PACKING': return { look: 'info', text: 'Đang đóng gói. Hủy được tới trước khi giao đi.' };
    case 'SHIPPING': return { look: 'info', text: `${o.carrier?.name ?? 'Đơn vị giao'} đang giao, mã ${o.carrier?.code ?? '–'}. Hàng đã trừ khỏi kho.` };
    case 'COMPLETED': return { look: 'done', text: o.payment === 'COD' ? `Khách đã nhận hàng và trả ${money(o.total)}.` : 'Khách đã nhận hàng.' };
    case 'RETURNED':
      return o.restockedAt
        ? { look: 'done', text: 'Đã đếm và nhập hàng hoàn về kho.' }
        : { look: 'warn', text: 'Khách không nhận, hàng đang về kho. Hàng về thì đếm lại rồi bấm Nhập hoàn.' };
    default:
      return o.refundedAt
        ? { look: 'done', text: `Đã hủy và hoàn ${money(o.total)}, mã giao dịch ${o.refundReference}.` }
        : { look: 'info', text: `Đơn đã hủy. Lý do: ${o.cancelReason ?? 'không ghi'}` };
  }
}

const STEP_NAMES: Record<string, string> = {
  NEW: 'Khách đặt', PACKING: 'Đóng gói', SHIPPING: 'Giao cho đơn vị vận chuyển', COMPLETED: 'Khách đã nhận', RETURNED: 'Không giao được', CANCELLED: 'Hủy đơn',
  PAID: 'Đã nhận tiền', RESTOCKED: 'Đã nhập hàng hoàn', REFUNDED: 'Đã hoàn tiền',
};
export const stepName = (status: string) => STEP_NAMES[status] ?? status;
export const when = (iso: string) => `${clock(new Date(iso))} ${dayMonth(new Date(iso))}`;

export const CANCEL_REASONS = ['Khách nhờ hủy', 'Hết hàng', 'Không gọi được khách', 'Khách chưa chuyển khoản', 'Đơn đặt trùng'];

// ───────── Đổi trả (W-22, SM-13) ─────────

export const TICKET_LOOK: Record<TicketStatus, { label: string; kind: Look }> = {
  PENDING: { label: 'Chờ duyệt', kind: 'bad' },
  NEED_INFO: { label: 'Chờ khách bổ sung', kind: 'wait' },
  AWAITING_GOODS: { label: 'Chờ hàng về', kind: 'wait' },
  INSPECTING: { label: 'Cần kiểm hàng', kind: 'info' },
  AWAITING_REFUND: { label: 'Chờ hoàn tiền', kind: 'wait' },
  DONE: { label: 'Đã xong', kind: 'done' },
  REJECTED: { label: 'Từ chối', kind: 'off' },
  CANCELLED: { label: 'Đã đóng', kind: 'off' },
};
export const REASON_NAMES: Record<ReturnReason, string> = { NOT_FIT: 'Không vừa size', CHANGE_MIND: 'Đổi ý, không hợp', DEFECT: 'Hàng lỗi, hỏng', WRONG_ITEM: 'Giao nhầm món' };
export const DESTINATIONS: { value: Destination; label: string }[] = [
  { value: 'SALEABLE', label: 'Hàng bán' }, { value: 'HOLD', label: 'Chờ xử lý' }, { value: 'RETURN_SUPPLIER', label: 'Trả nhà cung cấp' }, { value: 'DISPOSE', label: 'Chờ hủy' },
];
/** Hàng lỗi thì không gợi ý cất lại chỗ hàng bán. */
export const firstPlace = (reason: ReturnReason): Destination => (reason === 'DEFECT' ? 'HOLD' : 'SALEABLE');

const TICKET_STEPS: Record<string, string> = {
  PENDING: 'Khách gửi yêu cầu', NEED_INFO: 'Hỏi thêm khách', AWAITING_GOODS: 'Duyệt, hẹn mang hàng tới', INSPECTING: 'Đã nhận hàng về', AWAITING_REFUND: 'Kiểm xong, chờ hoàn tiền',
  DONE: 'Đã xong', REJECTED: 'Từ chối', CANCELLED: 'Đóng phiếu', BANK_WRONG: 'Tài khoản nhận tiền sai', BANK_CHANGED: 'Khách nhập lại tài khoản',
};
export const ticketStep = (status: string) => TICKET_STEPS[status] ?? status;

/** Khách gửi phiếu sau khi nhận hàng mấy ngày. */
export const daysAfter = (ticket: Ticket) =>
  ticket.orderCompletedAt ? Math.max(0, Math.floor((new Date(ticket.createdAt).getTime() - new Date(ticket.orderCompletedAt).getTime()) / DAY)) : null;

export function ticketNoteOf(t: Ticket): Say | null {
  switch (t.status) {
    case 'NEED_INFO': return { look: 'warn', text: `Đã hỏi khách: ${t.note ?? ''}` };
    case 'AWAITING_GOODS': return { look: 'info', text: t.way === 'STORE' ? `Khách mang hàng tới cửa hàng, đọc mã ${t.code}.` : `Khách gửi qua đơn vị giao, trên gói ghi ${t.code}.` };
    case 'INSPECTING': return { look: 'warn', text: 'Hàng đã về. Kiểm rồi chọn chỗ cất.' };
    case 'AWAITING_REFUND': return { look: 'warn', text: t.bankWrong ? 'Tài khoản khách đưa không đúng, đang chờ khách nhập lại.' : `Hàng đạt. Chuyển trả khách ${money(t.amount)}.` };
    case 'DONE': return { look: 'done', text: t.reference ? `Đã chuyển ${money(t.amount)}, mã giao dịch ${t.reference}.` : 'Đã đổi xong.' };
    case 'REJECTED': return { look: 'info', text: `Đã từ chối. Lý do: ${t.note ?? 'không ghi'}` };
    default: return null;
  }
}

/** Nội dung chuyển khoản: chữ không dấu, để khớp sao kê. */
export const transferText = (code: string) => code.replace('-', '');

// ───────── Hàng đang bán (W-33) ─────────

export type ProductState = 'ON' | 'OUT' | 'NO_PHOTO' | 'OFF';
export const PRODUCT_LOOK: Record<ProductState, { label: string; kind: Look }> = {
  ON: { label: 'Đang bán', kind: 'done' }, OUT: { label: 'Tạm hết', kind: 'wait' }, NO_PHOTO: { label: 'Thiếu ảnh', kind: 'bad' }, OFF: { label: 'Đang ẩn', kind: 'off' },
};
/** Hàng mẫu có hình minh họa nên không tính là thiếu ảnh. */
export const hasPicture = ({ photos, details }: Pick<WebProduct, 'photos' | 'details'>) => photos.length > 0 || !!details.art;
export const productState = (p: WebProduct): ProductState => (p.online ? (p.available > 0 ? 'ON' : 'OUT') : hasPicture(p) ? 'OFF' : 'NO_PHOTO');
export const INDUSTRY_LABELS: Record<Industry, string> = { FASHION: 'Thời trang', ACCESSORY: 'Phụ kiện', COSMETIC: 'Mỹ phẩm' };
export const shownName = ({ webName, name }: Pick<WebProduct, 'webName' | 'name'>) => webName || name;
export const matches = (text: string, ...fields: (string | null)[]) => plain(fields.filter(Boolean).join(' ')).includes(plain(text));

/** Các dòng thông tin hay dùng của từng ngành, món nào có dòng khác thì giữ thêm. */
export const SPEC_NAMES = {
  FASHION: ['Chất liệu', 'Dáng', 'Giặt', 'Mẫu mặc'],
  ACCESSORY: ['Chất liệu', 'Kích thước', 'Bảo quản'],
  COSMETIC: ['Hợp với', 'Thành phần chính', 'Cách dùng', 'Dùng sau khi mở', 'Xuất xứ'],
};

// ───────── Đánh giá (W-23) ─────────

export const unanswered = (r: WebReview) => !r.reply && !r.hiddenReason;
/** Chặn khoe số điện thoại của khách lên website. */
export const hasPhone = (text: string | null) => /(?:\+?84|0)(?:[\s.-]?\d){9}(?!\d)/.test(text ?? '');

// ───────── Lịch hẹn (W-24) ─────────

export const SERVICE_NAMES = { SKIN: 'Tư vấn da', STYLING: 'Phối đồ' };
export const BOOKING_LOOK: Record<BoardBooking['status'], { label: string; kind: Look }> = {
  BOOKED: { label: 'Đã xác nhận', kind: 'info' }, DONE: { label: 'Đã tới', kind: 'done' }, NO_SHOW: { label: 'Khách không tới', kind: 'off' },
};
export const isPast = ({ date, time }: Pick<BoardBooking, 'date' | 'time'>, now: Date) => new Date(`${date}T${time}:00+07:00`) <= now;
export const isBlocked = (blocks: Board['blocks'], day: string, time: string) => blocks.some((b) => b.day === day && b.from <= time && time <= b.to);

// ───────── Trang chủ, cài đặt (W-35, W-36) ─────────

export const moved = <T>(list: T[], from: number, to: number) => list.toSpliced(from, 1).toSpliced(to, 0, list[from]);
/** Quá giờ hẹn mở lại thì website tự mở. */
export const isClosed = (reopenAt: string | null, now: Date) => !!reopenAt && new Date(reopenAt) > now;

// ───────── Mã giảm giá (W-34) ─────────

export type PromoState = 'ON' | 'SOON' | 'OVER' | 'STOPPED';
export const PROMO_LOOK: Record<PromoState, { label: string; kind: Look }> = {
  ON: { label: 'Đang chạy', kind: 'done' }, SOON: { label: 'Sắp chạy', kind: 'info' }, OVER: { label: 'Hết hạn', kind: 'off' }, STOPPED: { label: 'Đã dừng', kind: 'off' },
};
export function promoState(p: AdminPromo, now: Date): PromoState {
  if (now >= new Date(p.endsAt) || (p.maxUses !== null && p.used >= p.maxUses)) return 'OVER';
  if (!p.active) return 'STOPPED';
  return now < new Date(p.startsAt) ? 'SOON' : 'ON';
}
export const promoGives = ({ kind, percent, amount }: Pick<AdminPromo, 'kind' | 'percent' | 'amount'>) =>
  kind === 'FREESHIP' ? 'Miễn phí giao' : percent ? `${String(percent).replace('.', ',')}%` : money(amount ?? 0);

export type PromoErrors = Partial<Record<'code' | 'value' | 'startsAt' | 'endsAt' | 'maxUses', string>>;
export function checkPromo(p: Omit<PromoInput, 'startsAt' | 'endsAt'> & { startsAt: string | null; endsAt: string | null }, others: AdminPromo[]): PromoErrors {
  const errors: PromoErrors = {};
  if (!/^[A-Z0-9]{3,20}$/.test(p.code)) errors.code = 'Từ 3 đến 20 chữ không dấu và số, viết liền';
  else if (others.some((o) => o.code === p.code)) errors.code = `Mã ${p.code} đã có, bạn đặt mã khác nhé`;
  if (p.kind === 'DISCOUNT' && !p.amount && !(p.percent && p.percent > 0 && p.percent <= 100)) errors.value = 'Nhập mức giảm';
  if (!p.startsAt) errors.startsAt = 'Nhập ngày, ví dụ 01/01/2027';
  if (!p.endsAt) errors.endsAt = 'Nhập ngày, ví dụ 31/01/2027';
  else if (p.startsAt && p.endsAt <= p.startsAt) errors.endsAt = 'Ngày kết thúc phải sau ngày bắt đầu';
  if (p.maxUses !== null && p.maxUses < 1) errors.maxUses = 'Nhập số lớn hơn 0, hoặc để trống';
  return errors;
}

/** Đầu ngày hoặc cuối ngày theo giờ Việt Nam. */
export const dayStart = (iso: string | null) => (iso ? new Date(`${iso}T00:00:00+07:00`).toISOString() : null);
export const dayEnd = (iso: string | null) => (iso ? new Date(new Date(`${iso}T00:00:00+07:00`).getTime() + DAY).toISOString() : null);
const two = (n: number) => String(n).padStart(2, '0');
export const showDay = (iso: string) => {
  const d = new Date(iso);
  return `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;
};
/** Mã hết hạn lúc 0 giờ hôm sau, nên ngày cuối còn dùng được là hôm trước. */
export const lastDay = (endsAt: string) => showDay(new Date(new Date(endsAt).getTime() - 1).toISOString());
