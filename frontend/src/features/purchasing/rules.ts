import { checkCategoryName, plain, showDate } from '../products/rules.ts';
import { parseDate } from '../settings/rules.ts';
import { itemName } from '../stock/rules.ts';
import type { StockItem } from '../stock/types.ts';
import type {
  CountDraft,
  Order,
  OrderDraft,
  Purchasing,
  Receipt,
  ReceiptLineInput,
  RejectReason,
  Supplier,
  SupplierInput,
} from './types.ts';

/** Còn dưới số ngày này thì người nhận phải chọn nhận hay từ chối (BR-26). Server cũng dùng đúng số này. */
export const MIN_DAYS = 60;

const code = (text: string) => plain(text).replace(/[^a-z0-9]/g, '');

/** Tìm bằng mã đơn, vài số cuối của mã, hoặc tên nhà cung cấp (D-090). */
export function findOrders(orders: Order[], suppliers: Supplier[], text: string) {
  const wanted = plain(text);
  if (!wanted) return orders;
  const nameOf = new Map(suppliers.map((s) => [s.id, plain(s.name)]));
  const short = code(text);
  return orders.filter((o) => (short && code(o.code).includes(short)) || nameOf.get(o.supplierId)?.includes(wanted));
}

export const orderedTotal = ({ lines }: Order) => lines.reduce((sum, l) => sum + l.ordered, 0);
export const receivedTotal = ({ lines }: Order) => lines.reduce((sum, l) => sum + l.received, 0);
export const missingOf = (line: { ordered: number; received: number }) => Math.max(0, line.ordered - line.received);
/** Giá trị đơn, null khi người xem không được biết giá. */
export const orderValue = ({ lines }: Order) =>
  lines.some((l) => l.price === null) ? null : lines.reduce((sum, l) => sum + l.ordered * l.price!, 0);

/** Giá đặt lần gần nhất của một món, để điền sẵn vào đơn mới. */
export const lastPrice = (orders: Order[], itemId: string) =>
  orders
    .filter((o) => o.status !== 'cancelled')
    .sort((a, b) => b.orderedOn.localeCompare(a.orderedOn))
    .flatMap((o) => o.lines)
    .find((l) => l.itemId === itemId)?.price ?? null;

/** Số đơn đã đặt của một nhà cung cấp, không tính đơn đã hủy. */
export function ordersOf({ orders }: Pick<Purchasing, 'orders'>, supplierId: string) {
  const days = orders.filter((o) => o.supplierId === supplierId && o.status !== 'cancelled').map((o) => o.orderedOn);
  return { count: days.length, last: days.sort().at(-1) ?? null };
}

export function checkSupplier(draft: SupplierInput, list: Supplier[], self?: string): { name?: string } {
  if (!draft.name.trim()) return { name: 'Hãy nhập tên nhà cung cấp' };
  const error = checkCategoryName(draft.name, list, self);
  return error ? { name: error } : {};
}

export type OrderErrors = Partial<Record<keyof OrderDraft, string>>;

export function checkOrder({ supplierId, placeId, orderedOn, expectedOn, lines }: OrderDraft): OrderErrors {
  const errors: OrderErrors = {};
  const from = parseDate(orderedOn);
  const to = parseDate(expectedOn);
  if (!supplierId) errors.supplierId = 'Cần chọn nhà cung cấp';
  if (!placeId) errors.placeId = 'Hãy chọn nơi nhận';
  if (!from) errors.orderedOn = 'Hãy nhập đủ ngày, tháng, năm';
  if (expectedOn && !to) errors.expectedOn = 'Hãy nhập đủ ngày, tháng, năm';
  else if (from && to && to < from) errors.expectedOn = 'Không được trước ngày đặt';
  if (!lines.length) errors.lines = 'Chưa có món nào. Tìm món ở ô Thêm hàng trước.';
  else if (lines.some((l) => !l.quantity)) errors.lines = 'Có món chưa điền số lượng đặt.';
  else if (lines.some((l) => l.price === null)) errors.lines = 'Có món chưa điền giá đặt.';
  return errors;
}

// ───────── Nhận hàng ─────────

/** Mở đơn ra nhận: điền sẵn số đã đặt để so với hàng thật. Phiếu còn nháp thì lấy lại số đang đếm. */
export function countFrom(order: Order | null, draft: Receipt | null): CountDraft[] {
  const blank = { lotNo: '', expiry: '', rejected: 0, reason: null, decision: null };
  if (!draft) {
    return (order?.lines ?? []).map((l, i) => ({ ...blank, key: i + 1, itemId: l.itemId, delivered: l.ordered, cost: l.price }));
  }
  return draft.lines.map((l, i) => {
    // Lô hết hạn do máy tự từ chối, sửa lại hạn dùng thì phải tính lại từ đầu.
    const auto = l.reason === 'EXPIRED';
    return {
      key: i + 1,
      itemId: l.itemId,
      lotNo: l.lotNo ?? '',
      expiry: l.expiry ? showDate(l.expiry) : '',
      delivered: l.delivered,
      rejected: auto ? 0 : l.rejected,
      reason: auto ? null : l.reason,
      decision: l.decision,
      cost: l.cost,
    };
  });
}

export type CountErrors = Partial<Record<'delivered' | 'rejected' | 'reason' | 'lotNo' | 'expiry', string>>;
export type CountRow = {
  line: CountDraft;
  item: StockItem;
  /** Số trên đơn đặt. null là không có trong đơn, hoặc là dòng lô thứ hai của cùng một món. */
  ordered: number | null;
  /** Giá trên đơn đặt, null khi không có hoặc không được biết. */
  orderPrice: number | null;
  /** Số từ chối và lý do sau khi tính cả lô hết hạn và lựa chọn của người nhận. */
  rejected: number;
  reason: RejectReason | null;
  /** Số vào kho = thực giao − từ chối. */
  accepted: number;
  expired: boolean;
  /** Điểm người nhận phải tự chọn (BR-24, BR-26). */
  question: { title: string; note: string } | null;
  errors: CountErrors;
};

const lotOf = (line: CountDraft) => line.lotNo.trim().toUpperCase();
const daysTo = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** Soát cả phiếu đang đếm so với đơn đặt. */
export function countRows(lines: CountDraft[], items: Map<string, StockItem>, order: Order | null, today: string): CountRow[] {
  const taken = new Map<string, number>();
  return lines.map((line, i) => {
    const item = items.get(line.itemId)!;
    const name = itemName(item);
    const from = order?.lines.find((l) => l.itemId === line.itemId);
    const delivered = line.delivered ?? 0;
    const expiry = parseDate(line.expiry);
    const days = expiry ? daysTo(today, expiry) : null;
    const expired = days !== null && days <= 0 && delivered > 0;
    const row: CountRow = {
      line,
      item,
      ordered: from && lines.findIndex((l) => l.itemId === line.itemId) === i ? from.ordered : null,
      orderPrice: from?.price ?? null,
      rejected: expired ? delivered : (line.rejected ?? 0),
      reason: expired ? 'EXPIRED' : line.rejected ? line.reason : null,
      accepted: 0,
      expired,
      question: null,
      errors: {},
    };
    row.accepted = Math.max(0, delivered - row.rejected);

    if (line.delivered === null) row.errors.delivered = 'Hãy nhập số đếm được';
    if (row.rejected > delivered) row.errors.rejected = 'Từ chối nhiều hơn số giao';
    if (row.rejected && !row.reason) row.errors.reason = 'Hãy chọn lý do từ chối';

    const before = taken.get(line.itemId) ?? 0;
    const over = from ? Math.min(row.accepted, Math.max(0, before + row.accepted - from.ordered)) : 0;
    const extra = !!order && !from;
    const near = days !== null && days < MIN_DAYS;
    if (row.accepted && (extra || over || near)) {
      row.question = {
        title: extra
          ? `Hàng ngoài đơn: ${name} × ${row.accepted}`
          : near
            ? `Hạn dùng ngắn: ${name}, lô ${lotOf(line) || 'chưa ghi'}`
            : `Giao thừa: ${name} × ${over}`,
        note: [
          extra ? `Không có trong ${order!.code}. Nhận thêm hay trả lại?` : '',
          near ? `Hạn dùng còn ${days} ngày, dưới ngưỡng nhận hàng ${MIN_DAYS} ngày.` : '',
          over && near ? `Đơn chỉ đặt ${from!.ordered}, thừa ${over}. Từ chối là trả cả ${row.accepted}.` : '',
          over && !near ? `${order!.code} chỉ đặt ${from!.ordered}. Nhận luôn hay trả lại phần thừa?` : '',
        ]
          .filter(Boolean)
          .join(' '),
      };
      if (line.decision === 'reject') {
        // Chỉ thừa số lượng thì trả lại phần thừa, còn lại thì trả cả dòng.
        const back = over && !near ? over : row.accepted;
        row.reason = row.reason ?? (extra || !near ? 'OVER_ORDER' : 'NEAR_EXPIRY');
        delete row.errors.reason;
        row.rejected += back;
        row.accepted -= back;
      }
    }
    taken.set(line.itemId, before + row.accepted);

    if (item.industry === 'cosmetic' && row.accepted) {
      if (!lotOf(line)) row.errors.lotNo = 'Hãy nhập số lô';
      if (!expiry) row.errors.expiry = 'Hãy nhập hạn dùng đủ ngày, tháng, năm';
    }
    if (lines.some((o, j) => j < i && o.itemId === line.itemId && lotOf(o) === lotOf(line) && (o.delivered || item.industry !== 'cosmetic'))) {
      row.errors.lotNo = lotOf(line) || item.industry !== 'cosmetic' ? 'Lô này đã nhập hai lần' : row.errors.lotNo;
    }
    return row;
  });
}

type CountInfo = { reason: string; supplierId: string | null };

/** Điều đầu tiên còn thiếu trước khi nhập kho, null là nhập được. */
export function checkCount(rows: CountRow[], order: Order | null, { reason, supplierId }: CountInfo) {
  if (!order && !supplierId) return 'Hãy chọn nhà cung cấp.';
  if (!order && !reason.trim()) return 'Hãy ghi lý do nhận hàng không có đơn đặt.';
  if (!rows.length) return 'Chưa có món nào. Tìm món ở ô Thêm hàng trước.';
  const wrong = rows.find((r) => Object.keys(r.errors).length);
  if (wrong) return `${itemName(wrong.item)}: ${Object.values(wrong.errors)[0]}.`;
  if (rows.every((r) => !r.line.delivered)) return 'Chưa có món nào được giao. Nhà cung cấp không giao nữa thì hủy đơn đặt.';
  const open = rows.find((r) => r.question && !r.line.decision);
  return open ? `${itemName(open.item)}: chọn nhận hay từ chối ở bên dưới.` : null;
}

/** Những món nhập kho khác số đã đặt, để xem lại lần cuối trước khi xác nhận. */
export function differences(rows: CountRow[], order: Order | null): string[] {
  if (!order) return [];
  const names = new Map(rows.map((r) => [r.item.id, itemName(r.item)]));
  return [...names].flatMap(([id, name]) => {
    const ordered = order.lines.find((l) => l.itemId === id)?.ordered ?? 0;
    const got = rows.reduce((sum, r) => sum + (r.item.id === id ? r.accepted : 0), 0);
    if (got === ordered) return [];
    if (!ordered) return [`${name}: không có trong đơn, nhập kho ${got}`];
    return [`${name}: đặt ${ordered}, nhập kho ${got}, ${got < ordered ? `thiếu ${ordered - got}` : `thừa ${got - ordered}`}`];
  });
}

/** Dòng gửi lên server. Lưu nháp thì giữ số đang gõ, nhập kho thì gửi số đã tính xong. */
export function toReceiptLines(rows: CountRow[], confirm: boolean): ReceiptLineInput[] {
  // Đã chịu nhận phần thừa thì mọi lô của món đó đều nhận.
  const taken = new Set(rows.filter((r) => r.question && r.line.decision === 'accept').map((r) => r.item.id));
  return rows.map(({ line, item, ...row }) => ({
    itemId: line.itemId,
    lotNo: line.lotNo.trim() || null,
    expiry: parseDate(line.expiry),
    delivered: line.delivered ?? 0,
    rejected: confirm ? row.rejected : (line.rejected ?? 0),
    reason: confirm ? row.reason : line.reason,
    decision: line.decision ?? (confirm && taken.has(item.id) ? 'accept' : null),
    cost: line.cost,
  }));
}
