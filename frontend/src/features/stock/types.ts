import type { Industry, VariantOptions } from '../products/types.ts';

/** Một biến thể, đếm tồn theo mã SKU này. */
export type StockItem = VariantOptions & {
  id: string;
  sku: string;
  barcode: string;
  product: string;
  industry: Industry;
  minStock: number;
  hidden: boolean;
};

/** Số của một món ở một nơi, mỹ phẩm thì tách theo lô (FR-INV-01). */
export type Balance = {
  placeId: string;
  itemId: string;
  lotNo: string | null;
  /** yyyy-mm-dd */
  expiry: string | null;
  /** Số ở vị trí bán, chưa trừ phần đang giữ cho đơn và không gồm tester. */
  onHand: number;
  reserved: number;
  tester: number;
};

/** nearDays: lô còn dưới số ngày này là cận hạn (BR-04). */
export type StockData = { items: StockItem[]; balances: Balance[]; nearDays: number };

export type OpeningLine = { itemId: string; lotNo?: string; expiry?: string; quantity: number; unitCost: number };
export type OpeningInput = { placeId: string; startDate: string; lines: OpeningLine[] };

/** Dòng đang gõ ở màn nhập tồn đầu kỳ. Hạn dùng là chữ dd/mm/yyyy. */
export type OpeningDraft = {
  key: number;
  itemId: string;
  lotNo: string;
  expiry: string;
  quantity: number | null;
  unitCost: number | null;
};

export type StockService = {
  /** readsSettings: chỉ Chủ và Quản lý được đọc ngưỡng cận hạn trong Cài đặt. */
  load(readsSettings: boolean): Promise<StockData>;
  open(input: OpeningInput): Promise<void>;
};
