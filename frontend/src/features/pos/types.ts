import type { Industry, VariantOptions } from '../products/types.ts';

/** Một lô mỹ phẩm và số còn lấy được. Hạn dùng là yyyy-mm-dd. */
export type Lot = { lotNo: string; expiry: string; available: number };

/** Một biến thể bán được ở quầy này. `lots` xếp theo thứ tự xuất (BR-03), không theo lô thì trống. */
export type SaleItem = VariantOptions & {
  id: string;
  productId: string;
  product: string;
  sku: string;
  barcode: string;
  category: string;
  industry: Industry;
  price: number;
  /** Đã trừ phần đang giữ cho mọi đơn, kể cả đơn chờ đang mở. */
  available: number;
  lots: Lot[];
};

/** discountPct: giảm trên mức này thì cần Quản lý duyệt (BR-08). popular: mã sản phẩm bán nhiều nhất đứng đầu. */
export type Counter = { discountPct: number; items: SaleItem[]; popular: string[] };

export type CashShift = { id: string; cashierId: string; status: 'OPEN' | 'CLOSING'; openedAt: string };
export type Colleague = { id: string; name: string };

export type Discount = { kind: 'percent' | 'money'; value: number };
export type CartLine = { itemId: string; quantity: number; discount: Discount | null };

export type HeldLine = { variantId: string; quantity: number; lineDiscount: number; lots: Lot[] };
export type HeldOrder = {
  id: string;
  savedAt: string;
  salesEmployeeId: string;
  /** Lượt duyệt giảm giá còn dùng được cho đơn này. */
  approvalId: string | null;
  orderDiscount: number;
  total: number;
  lines: HeldLine[];
};

export type Cart = {
  /** Gửi lại cùng mã thì server không tạo thêm đơn. */
  requestId: string;
  lines: CartLine[];
  discount: Discount | null;
  advisorId: string;
  /** Quản lý đã duyệt cho đúng giỏ có dấu này. */
  approval: { id: string; mark: string } | null;
  /** Đơn chờ đang mở trong giỏ. Server vẫn giữ hàng cho nó. */
  heldId: string | null;
};

/** Giỏ dạng server nhận: tiền giảm đã tính ra đồng. */
export type Draft = {
  requestId: string;
  lines: { variantId: string; quantity: number; unitPrice: number; lineDiscount: number }[];
  orderDiscount: number;
  salesEmployeeId: string;
  approvalId: string | null;
};

/** Việc màn bán hàng cần từ server, bằng phiên PIN của người đang bán. Server từ chối thì ném ApiError. */
export type PosService = {
  /** null: quầy chưa mở ca thu ngân. */
  shift(): Promise<CashShift | null>;
  counter(): Promise<Counter>;
  /** Người đang trong ca ở cửa hàng này. */
  advisors(): Promise<Colleague[]>;
  held(): Promise<HeldOrder[]>;
  /** Lưu đơn chờ mới, hoặc cập nhật đơn chờ `id`. */
  hold(draft: Draft, id: string | null): Promise<string>;
  drop(id: string): Promise<void>;
  /** Đổi mã Quản lý vừa nhập PIN lấy một lượt duyệt cho đúng giỏ này. */
  approve(approvalToken: string, draft: Draft): Promise<string>;
  /** Phiên PIN tự hết sau 15 phút, còn thao tác thì gọi để giữ. */
  renew(): Promise<void>;
  /** Người bán vừa nhập lại PIN. */
  resume(session: string): void;
};
