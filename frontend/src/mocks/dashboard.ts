import type { IconName } from '@/components/ui/icons';

/** DỮ LIỆU GIẢ cho màn Tổng quan. Tổng khớp số trên Figma W-01. Đơn vị tiền: đồng. */
export const UNREAD = 3;

const HOURS = [
  [7, 126],
  [8, 325],
  [9, 541],
  [10, 784],
  [11, 959],
  [12, 1136],
  [13, 685],
  [14, 523],
  [15, 613],
  [16, 893],
  [17, 1200],
  [18, 1650],
  [19, 1350],
  [20, 983],
  [21, 514],
  [22, 198],
];

/** Doanh thu của kho tổng chính là dòng Website (D-066). sold: số bán của từng món trong BEST. */
const BY_PLACE = [
  { id: 'ch1', source: 'Cửa hàng 1', slug: 'sales', orders: 15, revenue: 4_890_000, sold: [4, 2, 2] },
  { id: 'ch2', source: 'Cửa hàng 2', slug: 'sales', orders: 10, revenue: 3_310_000, sold: [2, 2, 2] },
  { id: 'ch3', source: 'Cửa hàng 3', slug: 'sales', orders: 7, revenue: 2_290_000, sold: [2, 1, 1] },
  { id: 'kho', source: 'Website', slug: 'orders', orders: 6, revenue: 1_990_000, sold: [1, 2, 1] },
];
const BEST = [
  { name: 'Áo sơ mi Linen', price: 349_000 },
  { name: 'Kem chống nắng 50 ml', price: 289_000 },
  { name: 'Son lì', price: 199_000 },
];
const TILLS: Record<string, string[]> = { ch1: ['Quầy 01'], ch2: ['Quầy 02'], ch3: [] };
const ALERTS: Record<string, { low: number; expiring: number }> = {
  ch1: { low: 1, expiring: 1 },
  ch2: { low: 1, expiring: 0 },
  ch3: { low: 0, expiring: 1 },
  kho: { low: 2, expiring: 1 },
};
const TO_PACK = 4;

type Todo = { place: string; icon: IconName; title: string; note: string; slug: string };
const TODOS: Todo[] = [
  { place: 'kho', icon: 'globe', title: `${TO_PACK} đơn website`, note: 'Chờ đóng gói', slug: 'orders' },
  { place: 'ch1', icon: 'clock', title: '2 yêu cầu chỉnh công', note: 'Chờ duyệt', slug: 'attendance' },
  {
    place: 'ch1',
    icon: 'wallet',
    title: '1 ca lệch két chờ kiểm tra',
    note: 'Ca sáng, thiếu 50.000đ',
    slug: 'sales',
  },
  { place: 'ch2', icon: 'calendar', title: 'Lịch tuần 28/12 chưa công bố', note: 'Đang chờ lịch', slug: 'shifts' },
];

const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

/** Số liệu của một nơi, hoặc của tất cả khi place là null. */
export function dashboardOf(place: string | null) {
  const rows = BY_PLACE.filter((p) => !place || p.id === place);
  const alerts = rows.map((p) => ALERTS[p.id]);
  const revenue = sum(rows.map((p) => p.revenue));

  const share = revenue / sum(HOURS.map(([, k]) => k * 1000));
  const hours = HOURS.map(([hour, k]) => ({ hour, amount: Math.round(k * share) * 1000 }));
  // Làm tròn từng giờ bị lệch vài nghìn, dồn vào giờ cao điểm cho khớp tổng.
  const peak = hours.reduce((a, b) => (b.amount > a.amount ? b : a));
  peak.amount += revenue - sum(hours.map((h) => h.amount));

  return {
    revenue,
    orders: sum(rows.map((p) => p.orders)),
    hours,
    sources: rows.map(({ source, slug, orders, revenue: amount }) => ({ name: source, slug, orders, amount })),
    tills: rows.flatMap((p) => TILLS[p.id] ?? []),
    toPack: TO_PACK,
    low: sum(alerts.map((a) => a.low)),
    expiring: sum(alerts.map((a) => a.expiring)),
    best: BEST.map(({ name, price }, i) => {
      const sold = sum(rows.map((p) => p.sold[i]));
      return { name, sold, amount: sold * price };
    }),
    todos: TODOS.filter((t) => !place || t.place === place).map((t) => ({
      ...t,
      place: BY_PLACE.find((p) => p.id === t.place)!,
    })),
  };
}
