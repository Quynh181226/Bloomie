export type Department = 'fashion' | 'accessories' | 'beauty';

/** `family` là nhóm màu trong bộ lọc, ví dụ Be và Kem cùng nhóm be. */
export type Color = { name: string; hex: string; family?: string };

/** `photo` là khách có gửi ảnh, hàng mẫu dùng hình minh họa thay ảnh. */
export type Review = { name: string; date: string; stars: number; variant: string; text: string; photo?: boolean; /** Ảnh thật khách gửi. */ photos?: string[]; /** Cửa hàng trả lời. */ reply?: string };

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
  /** Giá của lựa chọn khác `price`, ví dụ chai 50 ml đắt hơn chai 30 ml. */
  prices?: Record<string, number>;
  /** Giá trước khi giảm. */
  was?: number;
  isNew?: boolean;
  /** Hình minh họa và màu nền, dùng khi món chưa có ảnh. */
  art: string;
  tint: string;
  /** Địa chỉ ảnh thật, ảnh đầu là ảnh đại diện. */
  photos?: string[];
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
  /** Cửa hàng tắt đánh giá cho món này. */
  reviewsOff?: boolean;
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

export type Promo = { code: string; label: string } & ({ kind: 'money'; off: number; /** Giảm theo %, có thì bỏ qua `off`. */ percent?: number; /** Tiền hàng tối thiểu để dùng mã. */ min?: number; /** Chỉ giảm cho ngành này. */ departments?: Department[] }
  | { kind: 'ship'; min?: number }
);

export type Receiver = {
  name: string;
  phone: string;
  province: string;
  ward: string;
  street: string;
  note: string;
};

/** `paid` là tiền thật đã trả cho cả dòng, server tính. */
export type OrderItem = CartLine & { name: string; price: number; paid?: number; /** Đã viết đánh giá. */ reviewed?: boolean };

/** Trạng thái đơn website, theo SM-01. */
export type OrderStatus = 'new' | 'packing' | 'shipping' | 'completed' | 'returned' | 'cancelled';

export type Order = {
  code: string;
  createdAt: string;
  payment: 'cod' | 'transfer';
  status: OrderStatus;
  /** Lúc đơn vào từng trạng thái sau khi đặt. */
  times: Partial<Record<OrderStatus, string>>;
  /** Lúc cửa hàng nhận được tiền chuyển khoản. Hủy đơn đã có giờ này thì phải hoàn tiền. */
  paidAt?: string;
  cancelReason?: string;
  carrier?: { name: string; code: string };
  receiver: Receiver;
  items: OrderItem[];
  codes: string[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  /** Mức tiền hàng của mã đã dùng, trả bớt dưới mức này thì mã hết tác dụng (BR-37). */
  min?: number;
  /** Email tài khoản đã đặt, trống khi khách không đăng nhập. */
  owner?: string;
  /** Món hết hàng sau khi khách trả tiền, cửa hàng hủy đơn và hoàn đủ (BR-45). */
  soldOut?: string;
  /** Lúc cửa hàng chuyển trả tiền của đơn hủy. */
  refundedAt?: string;
};

export type OrderDraft = {
  lines: CartLine[];
  codes: string[];
  payment: Order['payment'];
  receiver: Receiver;
  owner?: string;
  /** Số tiền khách đang thấy. Server tính ra khác thì chưa đặt vội. */
  total: number;
};

export type PlaceResult = { order: Order } | { soldOut: CartLine } | { error: string; /** Giá hoặc phí vừa đổi, cần tải lại hàng. */ changed?: true };

/** Hóa đơn mua tại cửa hàng có đọc số điện thoại, khách chỉ xem. */
export type StoreBill = { code: string; createdAt: string; phone: string; items: OrderItem[]; total: number; paidBy: string };

export type ReturnReason = 'fit' | 'mind' | 'defect' | 'wrong';
/** Trạng thái phiếu đổi trả theo SM-13, bỏ Nháp vì khách gửi là sang Chờ duyệt. */
export type ReturnStatus = 'pending' | 'info' | 'waiting' | 'checking' | 'paying' | 'done' | 'rejected' | 'cancelled';
/** `line` là vị trí của món trong đơn gốc. `to` là món đổi sang. */
export type ReturnItem = OrderItem & { line: number; to?: OrderItem };

export type ReturnTicket = {
  code: string;
  kind: 'refund' | 'exchange';
  order: string;
  createdAt: string;
  status: ReturnStatus;
  times: Partial<Record<ReturnStatus, string>>;
  reason: ReturnReason;
  items: ReturnItem[];
  photos: string[];
  way: 'store' | 'carrier';
  /** Tiền cửa hàng hoàn; âm là khách trả thêm khi đổi món đắt hơn. */
  amount: number;
  /** Server giả chỉ giữ 4 số cuối của tài khoản. */
  bank?: { name: string; owner: string; last4: string };
  /** Chuyển tiền không được vì sai tài khoản, chờ khách nhập lại. */
  bankWrong?: boolean;
  /** Lý do từ chối, hoặc điều cửa hàng cần hỏi thêm. */
  note?: string;
  transaction?: string;
};

export type ReturnDraft = {
  order: string;
  kind: ReturnTicket['kind'];
  reason: ReturnReason;
  items: { line: number; qty: number; to?: { slug: string; variant: string } }[];
  photos: string[];
  way: ReturnTicket['way'];
  bank?: { bank: string; owner: string; account: string };
};

/** Đánh giá khách vừa viết. Mỗi món của một đơn viết một bài. */
export type NewReview = Review & { order: string; slug: string };
export type ReviewDraft = { line: number; stars: number; text: string; photos: string[] };

export type ShopState = {
  orders: Order[];
  returns: ReturnTicket[];
  bills: StoreBill[];
  reviews: NewReview[];
  /** Số đã bán thêm kể từ lúc đóng gói trang, theo "slug|lựa chọn". */
  taken: Record<string, number>;
};

export type ShopService = {
  checkPromo: (code: string) => Promise<{ promo: Promo } | { error: string }>;
  placeOrder: (draft: OrderDraft) => Promise<PlaceResult>;
  /** Hỏi xem cửa hàng đã nhận được tiền chưa. */
  confirmTransfer: (code: string) => Promise<Order | null>;
  /** Chỉ trả về đơn khi đúng cả mã và số điện thoại đặt hàng. */
  findOrder: (code: string, phone: string) => Promise<Order | null>;
  /** Đơn đã giao đi thì không hủy, trả về đơn như hiện có. */
  cancelOrder: (code: string, reason?: string) => Promise<Order | null>;
  /** Lỗi là câu báo cho khách. */
  sendReturn: (draft: ReturnDraft) => Promise<{ ticket: ReturnTicket } | { error: string }>;
  cancelReturn: (code: string) => Promise<ReturnTicket | null>;
  addReturnPhotos: (code: string, photos: string[]) => Promise<ReturnTicket | null>;
  /** Sửa tài khoản nhận tiền khi cửa hàng báo sai. */
  changeBank: (code: string, bank: NonNullable<ReturnDraft['bank']>) => Promise<ReturnTicket | null>;
  /** Trả về số bài đã đăng. */
  sendReviews: (order: string, name: string, drafts: ReviewDraft[]) => Promise<number>;
  /** Báo qua email vì cửa hàng không dùng SMS (D-072). */
  notifyWhenBack: (input: { slug: string; variant: string; email: string }) => Promise<void>;
  /** S-47 Nhắn cho cửa hàng. */
  sendMessage: (input: { name: string; phone: string; text: string }) => Promise<void>;
};

export type BookingKind = 'skin' | 'styling';
/** Lịch hẹn tại cửa hàng. `date` dạng 2026-12-24, `time` dạng 15:00, đều theo giờ Việt Nam. */
export type Booking = {
  id: string;
  kind: BookingKind;
  store: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  note: string;
  status: 'booked' | 'cancelled';
  /** Email tài khoản đã đặt, trống khi khách không đăng nhập. */
  owner?: string;
};
type BookingResult = Promise<{ booking: Booking } | { error: string }>;
export type BookingService = {
  book: (draft: Omit<Booking, 'id' | 'status'>) => BookingResult;
  /** Đổi giờ ở cùng cửa hàng. */
  move: (id: string, date: string, time: string) => BookingResult;
  cancel: (id: string) => BookingResult;
};

export type Address = Omit<Receiver, 'note'> & { id: string; isDefault: boolean };

/** Tài khoản khách, tách khỏi tài khoản nhân viên (US-WEB-05). */
export type Customer = {
  email: string;
  name: string;
  phone: string;
  addresses: Address[];
  favorites: string[];
  size: string;
  shoe: string;
  skin: string;
  news: boolean;
};

export type CodeResult = { ok: true } | { ok: false; reason: 'wrong'; left: number } | { ok: false; reason: 'expired' };

export type CustomerService = {
  signIn: (email: string, password: string) => Promise<{ ok: true } | { ok: false; until?: Date }>;
  /** Gửi mã xác nhận email. Tài khoản chỉ có sau khi nhập đúng mã. */
  startSignUp: (input: { name: string; email: string; password: string }) => Promise<{ expiresAt: Date } | { taken: true }>;
  finishSignUp: (email: string, code: string) => Promise<CodeResult>;
  /** Luôn báo đã gửi để không lộ email nào có tài khoản. */
  requestCode: (email: string) => Promise<{ expiresAt: Date }>;
  checkCode: (email: string, code: string) => Promise<CodeResult>;
  resetPassword: (email: string, code: string, password: string) => Promise<CodeResult>;
  save: (email: string, change: Partial<Omit<Customer, 'email'>>) => Promise<void>;
  remove: (email: string) => Promise<void>;
};
