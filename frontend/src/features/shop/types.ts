export type Department = 'fashion' | 'accessories' | 'beauty';

/** `family` là nhóm màu trong bộ lọc, ví dụ Be và Kem cùng nhóm be. */
export type Color = { name: string; hex: string; family?: string };

export type Review = { name: string; date: string; stars: number; variant: string; text: string };

export type Product = {
  /** Phần cuối của địa chỉ trang, không đổi khi sửa tên. */
  slug: string;
  name: string;
  brand: string;
  department: Department;
  /** Mã nhóm trong địa chỉ, ví dụ tops. */
  group: string;
  /** Loại nhỏ trong nhóm, ví dụ Áo sơ mi. */
  kind: string;
  price: number;
  /** Giá trước khi giảm. */
  was?: number;
  isNew?: boolean;
  /** Hình minh họa và màu nền, thay bằng ảnh thật sau. */
  art: string;
  tint: string;
  colorLabel: string;
  colors: Color[];
  /** Màu chọn sẵn khi mở trang. */
  startColor: number;
  /** Size hoặc dung tích. Hàng một cỡ thì không có. */
  options?: { label: string; values: string[] };
  /** Số còn đặt được ở kho tổng theo tên lựa chọn, ví dụ "Trắng / M" (BR-06, BR-42). */
  stock: Record<string, number>;
  rating?: number;
  reviewCount: number;
  reviews: Review[];
  description: string;
  specs: [label: string, value: string][];
  material?: string;
  skin?: string[];
  needs?: string[];
  /** Hạn dùng của lô đang bán. */
  expiry?: string;
  pairsWith: string[];
};

/** Một dòng trong giỏ. `variant` rỗng khi món không có màu và size. */
export type CartLine = { slug: string; variant: string; qty: number };

export type Promo = { code: string; label: string } & ({ kind: 'money'; off: number } | { kind: 'ship' });

export type Receiver = {
  name: string;
  phone: string;
  province: string;
  ward: string;
  street: string;
  note: string;
};

export type OrderItem = CartLine & { name: string; price: number };

export type Order = {
  code: string;
  createdAt: string;
  payment: 'cod' | 'transfer';
  /** `refund` là đã trả tiền mà món vừa hết, cửa hàng hoàn đủ (BR-45). */
  status: 'placed' | 'waiting' | 'paid' | 'refund' | 'cancelled';
  receiver: Receiver;
  items: OrderItem[];
  codes: string[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  /** Món hết hàng sau khi khách trả tiền. */
  soldOut?: string;
};

export type OrderDraft = {
  lines: CartLine[];
  codes: string[];
  payment: Order['payment'];
  receiver: Receiver;
};

export type PlaceResult = { order: Order } | { soldOut: CartLine } | { promoError: string };

export type ShopState = {
  orders: Order[];
  /** Số đã bán thêm kể từ lúc đóng gói trang, theo "slug|lựa chọn". */
  taken: Record<string, number>;
};

export type ShopService = {
  checkPromo: (code: string) => Promise<Promo | null>;
  placeOrder: (draft: OrderDraft) => Promise<PlaceResult>;
  /** Hỏi xem cửa hàng đã nhận được tiền chưa. */
  confirmTransfer: (code: string) => Promise<Order | null>;
  cancelOrder: (code: string) => Promise<void>;
  notifyWhenBack: (input: { slug: string; variant: string; phone: string }) => Promise<void>;
};
