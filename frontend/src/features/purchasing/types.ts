import type { Industry } from '../products/types.ts';

export type Supplier = {
  id: string;
  name: string;
  contact: string;
  phone: string;
  industry: Industry;
  address: string;
  /** false là đã ngừng hợp tác: không đặt thêm được, đơn và phiếu cũ vẫn giữ. */
  active: boolean;
};
export type SupplierInput = Omit<Supplier, 'id' | 'active'>;

/** SM-10 */
export type OrderStatus = 'draft' | 'sent' | 'received' | 'cancelled';
/** price là null với Nhân viên, vì server không gửi giá nhập (D-091). */
export type OrderLine = { itemId: string; ordered: number; received: number; price: number | null };
/** Ngày ghi dạng yyyy-mm-dd. */
export type Order = {
  id: string;
  code: string;
  placeId: string;
  supplierId: string;
  status: OrderStatus;
  orderedOn: string;
  expectedOn: string | null;
  note: string;
  cancelReason: string;
  /** Đơn cũ bị giao thiếu mà đơn này đặt lại. */
  reorderOf: string | null;
  lines: OrderLine[];
};
export type OrderInput = Pick<Order, 'placeId' | 'supplierId' | 'orderedOn' | 'expectedOn' | 'note'> & {
  /** true là đã báo cho nhà cung cấp, từ đó không sửa được nữa. */
  sent: boolean;
  lines: { itemId: string; quantity: number; price: number }[];
};
/** Đơn đang soạn. Ngày là chữ dd/mm/yyyy. */
export type OrderDraft = {
  supplierId: string | null;
  placeId: string | null;
  orderedOn: string;
  expectedOn: string;
  note: string;
  lines: { itemId: string; quantity: number | null; price: number | null }[];
};

export type RejectReason = 'DAMAGED' | 'WRONG_ITEM' | 'EXPIRED' | 'NEAR_EXPIRY' | 'OVER_ORDER';
export const REASON_NAMES: Record<RejectReason, string> = {
  DAMAGED: 'Hỏng, móp hộp',
  WRONG_ITEM: 'Giao sai hàng',
  NEAR_EXPIRY: 'Hạn dùng ngắn',
  OVER_ORDER: 'Thừa so với đơn',
  EXPIRED: 'Lô đã hết hạn',
};
export type Decision = 'accept' | 'reject';

export type ReceiptLineInput = {
  itemId: string;
  lotNo: string | null;
  expiry: string | null;
  delivered: number;
  rejected: number;
  reason: RejectReason | null;
  decision: Decision | null;
  /** null với Nhân viên. Gửi null thì server lấy giá trên đơn đặt. */
  cost: number | null;
};
export type ReceiptLine = ReceiptLineInput & { id: string; priceDiffers: boolean | null };
export type Receipt = {
  id: string;
  code: string;
  placeId: string;
  orderId: string | null;
  supplierId: string;
  /** SM-11. Đã nhập kho thì khóa. */
  status: 'draft' | 'confirmed';
  noOrderReason: string;
  /** Tên người nhận. */
  receiver: string;
  deliverer: string;
  day: string;
  lines: ReceiptLine[];
};
export type ReceiptInput = {
  placeId: string;
  orderId: string | null;
  supplierId: string | null;
  noOrderReason: string;
  deliverer: string;
  /** true là nhập kho và khóa phiếu, false là lưu nháp. */
  confirm: boolean;
  lines: ReceiptLineInput[];
};

/** Một dòng đang đếm. Hạn dùng là chữ dd/mm/yyyy. */
export type CountDraft = {
  key: number;
  itemId: string;
  lotNo: string;
  expiry: string;
  delivered: number | null;
  rejected: number | null;
  reason: RejectReason | null;
  decision: Decision | null;
  cost: number | null;
};

export type Purchasing = { suppliers: Supplier[]; orders: Order[]; receipts: Receipt[] };

export type PurchasingService = {
  /** placeIds: những nơi đang xem, để lấy tên người nhận. */
  load(placeIds: string[]): Promise<Purchasing>;
  saveSupplier(input: SupplierInput, id?: string): Promise<void>;
  setSupplierActive(id: string, active: boolean): Promise<void>;
  /** Trả mã đơn trong máy, để mở lại đúng đơn vừa lưu. */
  saveOrder(input: OrderInput, id?: string): Promise<string>;
  cancelOrder(id: string, reason: string): Promise<void>;
  /** Tạo đơn nháp cho phần giao thiếu. */
  reorder(id: string): Promise<string>;
  saveReceipt(input: ReceiptInput, id?: string): Promise<string>;
  correctPrices(id: string, prices: { lineId: string; cost: number }[]): Promise<void>;
};
