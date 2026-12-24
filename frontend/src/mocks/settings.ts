import type {
  General,
  Holiday,
  Person,
  RegisteredTerminal,
  ReturnPolicy,
  SettingsService,
  ThisTerminal,
} from '../features/settings/types.ts';

/** DỮ LIỆU GIẢ cho trang Cài đặt. Các mức ban đầu theo FR-SYS-12 và Figma W-98. */
const GENERAL: General = {
  discountPct: 10,
  nearExpiryDays: 60,
  receivingMinDays: 60,
  lateGraceMin: 5,
  cashGap: 200_000,
  earlyMin: 30,
  lateCount: 3,
  gapCount: 3,
  autoLockMin: 15,
  photoDays: 60,
  takePhoto: true,
  floatKeep: 1_000_000,
  floatGap: 50_000,
  payTransfer: true,
  payCard: true,
  payWallet: true,
  shopName: 'Bloomie',
  addresses: {
    ch1: 'Số 12 đường Mẫu 1, Hà Nội (giả lập)',
    ch2: 'Số 34 đường Mẫu 2, Hà Nội (giả lập)',
    ch3: 'Số 56 đường Mẫu 3, Hà Nội (giả lập)',
    kho: 'Số 78 đường Mẫu 4, Hà Nội (giả lập)',
  },
};

const TERMINALS: RegisteredTerminal[] = [
  { id: 'm1', name: 'Máy quầy 01', placeId: 'ch1', registeredOn: '2026-12-01' },
  { id: 'm2', name: 'Máy quầy 02', placeId: 'ch1', registeredOn: '2026-12-12' },
  { id: 'm3', name: 'Máy quầy 01', placeId: 'ch2', registeredOn: '2026-12-01' },
  { id: 'm4', name: 'Máy quầy 01', placeId: 'ch3', registeredOn: '2026-12-01' },
  { id: 'm5', name: 'Máy chấm công', placeId: 'kho', registeredOn: '2026-12-01' },
];

const HOLIDAYS: Holiday[] = [
  { id: 'h1', name: 'Tết Dương lịch', from: '2027-01-01', to: '2027-01-01', rate: 300 },
  {
    id: 'h2',
    name: 'Tết Nguyên đán (cần Chủ xác nhận theo thông báo)',
    from: '2027-02-05',
    to: '2027-02-09',
    rate: 300,
  },
  { id: 'h3', name: 'Ngày Chiến thắng', from: '2027-04-30', to: '2027-04-30', rate: 300 },
  { id: 'h4', name: 'Quốc tế Lao động', from: '2027-05-01', to: '2027-05-01', rate: 300 },
];

const RETURNS: ReturnPolicy = {
  storeRefund: '0',
  storeExchange: '7',
  webRefund: '7',
  webExchange: '7',
  dropCodeBelowLevel: true,
  chargeKeptGift: true,
  refundCheaperSwap: true,
  chargeFirstDelivery: false,
};

type Options = { people: Person[]; thisTerminal: () => ThisTerminal; delay?: number };

/** Giữ trong bộ nhớ, tải lại trang là về ban đầu. */
export function createMockSettings({ people, thisTerminal, delay = 0 }: Options): SettingsService {
  let data = { general: GENERAL, terminals: TERMINALS, people, holidays: HOLIDAYS, returns: RETURNS };
  let lastId = 100;
  /** Lần đăng ký đã đưa vào danh sách, để thu hồi rồi thì không tự hiện lại. */
  let listed: ThisTerminal = null;
  const wait = () => new Promise((done) => setTimeout(done, delay));

  return {
    async load() {
      await wait();
      const here = thisTerminal();
      const known = here && data.terminals.some((t) => t.name === here.name && t.placeId === here.place.id);
      if (here && here !== listed && !known) {
        const now = new Date();
        const two = (n: number) => String(n).padStart(2, '0');
        const added = {
          id: `m${++lastId}`,
          name: here.name,
          placeId: here.place.id,
          registeredOn: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`,
        };
        data = { ...data, terminals: [...data.terminals, added] };
      }
      listed = here;
      return data;
    },
    async saveGeneral(change) {
      await wait();
      data = { ...data, general: { ...data.general, ...change } };
    },
    async revokeTerminal(id) {
      await wait();
      data = { ...data, terminals: data.terminals.filter((t) => t.id !== id) };
    },
    async saveRoles(personId, { owner, at }) {
      await wait();
      data = { ...data, people: data.people.map((p) => (p.id === personId ? { ...p, owner, at } : p)) };
    },
    async saveHoliday(holiday, id) {
      await wait();
      const kept = data.holidays.filter((h) => h.id !== id);
      const holidays = [...kept, { ...holiday, id: id ?? `h${++lastId}` }];
      data = { ...data, holidays: holidays.sort((a, b) => a.from.localeCompare(b.from)) };
    },
    async saveReturns(change) {
      await wait();
      data = { ...data, returns: { ...data.returns, ...change } };
    },
  };
}
