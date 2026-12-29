import type { Home, Industry, Rules, WebDetails } from '../shop/shelf.ts';

export type OrderStatus = 'NEW' | 'PACKING' | 'SHIPPING' | 'COMPLETED' | 'RETURNED' | 'CANCELLED';
export type Item = { id: string; variantId: string; slug: string; variant: string; name: string; sku: string; qty: number; price: number; paid: number };
/** Một mốc của đơn hoặc phiếu: tên trạng thái, hoặc RESTOCKED, REFUNDED, BANK_WRONG. */
export type Event = { status: string; at: string; note: string | null };
export type WebOrder = {
  id: string;
  code: string;
  createdAt: string;
  payment: 'COD' | 'TRANSFER';
  status: OrderStatus;
  paidAt: string | null;
  cancelReason: string | null;
  carrier: { name: string; code: string } | null;
  receiver: { name: string; phone: string; province: string; ward: string; street: string; note: string };
  email: string | null;
  items: Item[];
  codes: string[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  restockedAt: string | null;
  /** Cửa hàng còn phải hoàn đủ tiền đơn này cho khách. */
  refundDue: boolean;
  refundedAt: string | null;
  refundReference: string | null;
  events: Event[];
};
/** available: số bán được ở kho tổng theo mã biến thể. */
export type Orders = { orders: WebOrder[]; available: Record<string, number> };
export type OrderSteps = {
  paid: { reference?: string };
  pack: undefined;
  ship: { carrier: string; trackingNo: string };
  complete: undefined;
  fail: undefined;
  restock: { lines: { lineId: string; good: number }[]; note: string };
  cancel: { reason: string; message: string };
  refund: { reference: string };
};

export type TicketStatus = 'PENDING' | 'NEED_INFO' | 'AWAITING_GOODS' | 'INSPECTING' | 'AWAITING_REFUND' | 'DONE' | 'REJECTED' | 'CANCELLED';
export type ReturnReason = 'NOT_FIT' | 'CHANGE_MIND' | 'DEFECT' | 'WRONG_ITEM';
export type Destination = 'SALEABLE' | 'HOLD' | 'RETURN_SUPPLIER' | 'DISPOSE';
export type TicketItem = Item & { line: number; refund: number; to: Item | null; destination: Destination | null };
export type Ticket = {
  id: string;
  code: string;
  kind: 'REFUND' | 'EXCHANGE';
  order: string;
  createdAt: string;
  status: TicketStatus;
  reason: ReturnReason;
  items: TicketItem[];
  photos: string[];
  way: 'STORE' | 'CARRIER';
  /** Tiền cửa hàng hoàn; âm là khách trả thêm khi đổi món đắt hơn. */
  amount: number;
  /** Người không giữ tiền chỉ thấy 4 số cuối. */
  bank: { name: string; account: string; owner: string } | null;
  /** Chuyển tiền không được, đang chờ khách nhập lại tài khoản. */
  bankWrong: boolean;
  note: string | null;
  reference: string | null;
  customer: string;
  phone: string;
  orderCompletedAt: string | null;
  events: Event[];
};
export type TicketSteps = {
  ask: { text: string };
  reject: { text: string };
  approve: undefined;
  receive: { branchId: string };
  inspect: { asDescribed: boolean; note: string; lines: { lineId: string; destination: Destination }[] };
  refund: { reference: string };
  'bank-wrong': undefined;
};

export type WebProduct = {
  id: string;
  name: string;
  /** Tên riêng trên website, null thì dùng tên ở Hàng hóa. */
  webName: string | null;
  slug: string | null;
  category: string;
  industry: Industry;
  price: number;
  was: number | null;
  available: number;
  online: boolean;
  isNew: boolean;
  reviewsOn: boolean;
  /** Đang ẩn ở Hàng hóa. */
  hidden: boolean;
  description: string;
  details: WebDetails;
  photos: string[];
};
/** photos: mã ảnh đã có, hoặc ảnh mới dạng data:image/… */
export type WebProductInput = Pick<WebProduct, 'webName' | 'description' | 'details' | 'was' | 'isNew' | 'reviewsOn' | 'online' | 'photos'>;

export type WebReview = {
  id: string;
  product: string;
  variant: string;
  author: string;
  /** null với đánh giá mẫu, không gắn đơn nào. */
  orderCode: string | null;
  stars: number;
  text: string | null;
  photos: string[];
  createdAt: string;
  reply: string | null;
  /** null là đang hiện trên website. */
  hiddenReason: string | null;
};

export type BoardBooking = {
  id: string;
  kind: 'SKIN' | 'STYLING';
  date: string;
  time: string;
  name: string;
  phone: string;
  note: string | null;
  status: 'BOOKED' | 'DONE' | 'NO_SHOW';
  assigneeId: string | null;
  assigneeName: string | null;
};
export type Seat = { time: string; seats: number };
export type Block = { id: string; day: string; from: string; to: string; reason: string };
export type Board = { bookings: BoardBooking[]; seats: Seat[]; blocks: Block[] };
export type Person = { id: string; name: string };

export type PromoKind = 'DISCOUNT' | 'FREESHIP';
export type AdminPromo = {
  id: string;
  code: string;
  kind: PromoKind;
  percent: number | null;
  amount: number | null;
  minOrder: number;
  industries: Industry[];
  startsAt: string;
  endsAt: string;
  maxUses: number | null;
  used: number;
  active: boolean;
};
export type PromoInput = Omit<AdminPromo, 'id' | 'used' | 'active'>;

export type WebSettings = { rules: Rules; refundDays: number; exchangeDays: number };

/** Những thứ các màn đọc từ server. Chữ truyền vào là mã cửa hàng, chỉ lịch hẹn và người phụ trách cần. */
export type Reads = {
  orders: Orders;
  tickets: Ticket[];
  products: WebProduct[];
  reviews: WebReview[];
  board: Board;
  people: Person[];
  promos: AdminPromo[];
  settings: WebSettings;
  home: Home;
};

export type WebAdmin = { [K in keyof Reads]: (store: string) => Promise<Reads[K]> } & {
  orderStep<K extends keyof OrderSteps>(id: string, step: K, body: OrderSteps[K]): Promise<void>;
  ticketStep<K extends keyof TicketSteps>(id: string, step: K, body: TicketSteps[K]): Promise<void>;
  saveProduct(id: string, input: WebProductInput): Promise<void>;
  hideProduct(id: string): Promise<void>;
  reply(id: string, text: string): Promise<void>;
  hideReview(id: string, reason: string): Promise<void>;
  showReview(id: string): Promise<void>;
  assign(id: string, person: Person | null): Promise<void>;
  noShow(id: string): Promise<void>;
  setSeats(store: string, seats: Seat[]): Promise<void>;
  block(store: string, input: Omit<Block, 'id'>): Promise<void>;
  unblock(id: string): Promise<void>;
  savePromo(input: PromoInput, id?: string): Promise<void>;
  setPromoActive(id: string, active: boolean): Promise<void>;
  saveSettings(rules: Rules): Promise<void>;
  saveHome(home: Home): Promise<void>;
  photoUrl(photo: string): string;
};
