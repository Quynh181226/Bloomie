import { plain } from '../products/rules.ts';
import type { Industry } from '../products/types.ts';
import { parseDate } from '../settings/rules.ts';
import type { Balance, OpeningDraft, StockData, StockItem } from './types.ts';

/** Mức ban đầu của BR-04, dùng khi người xem không được đọc Cài đặt. */
export const NEAR_DAYS = 60;

export type StockRow = {
  key: string;
  placeId: string;
  item: StockItem;
  lotNo: string | null;
  expiry: string | null;
  /** Số ngày tới hạn dùng, null khi không theo lô. Từ 0 trở xuống là hết hạn (BR-29). */
  daysLeft: number | null;
  /** Đếm trên kệ, gồm cả tester. */
  onHand: number;
  reserved: number;
  tester: number;
  available: number;
};

/** "Áo sơ mi Linen · Trắng / M" */
export function itemName({ product, color, size, volume }: StockItem) {
  const option = [color, size, volume].filter(Boolean).join(' / ');
  return option ? `${product} · ${option}` : product;
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** Bảng tồn. Món chưa nhập hoặc đã hết sạch vẫn có một dòng số 0, còn từng lô đã hết thì bỏ. */
export function stockRows({ items, balances }: StockData, places: string[], today: string): StockRow[] {
  const byItem = new Map<string, Balance[]>();
  for (const b of balances) {
    if (!b.onHand && !b.tester) continue;
    const key = `${b.placeId}|${b.itemId}`;
    byItem.set(key, [...(byItem.get(key) ?? []), b]);
  }
  return items.flatMap((item) =>
    places.flatMap((placeId) => {
      const found = byItem.get(`${placeId}|${item.id}`) ?? [];
      const none: Balance = { placeId, itemId: item.id, lotNo: null, expiry: null, onHand: 0, reserved: 0, tester: 0 };
      return (found.length || item.hidden ? found : [none]).map((b) => {
        const daysLeft = b.expiry ? daysBetween(today, b.expiry) : null;
        return {
          key: [placeId, item.id, b.lotNo].join('|'),
          placeId,
          item,
          lotNo: b.lotNo,
          expiry: b.expiry,
          daysLeft,
          onHand: b.onHand + b.tester,
          reserved: b.reserved,
          tester: b.tester,
          available: daysLeft !== null && daysLeft <= 0 ? 0 : b.onHand - b.reserved,
        };
      });
    }),
  );
}

export type LowRow = { key: string; placeId: string; item: StockItem; available: number };

/** Món có khả dụng bằng hoặc dưới mức tối thiểu ở từng nơi, ít nhất lên đầu (FR-INV-07). */
export function lowStock(rows: StockRow[]): LowRow[] {
  const sums = new Map<string, LowRow>();
  for (const { placeId, item, available } of rows) {
    if (item.hidden) continue;
    const key = `${placeId}|${item.id}`;
    const sum = sums.get(key) ?? { key, placeId, item, available: 0 };
    sum.available += available;
    sums.set(key, sum);
  }
  return [...sums.values()].filter((r) => r.available <= r.item.minStock).sort((a, b) => a.available - b.available);
}

export const isNear = ({ daysLeft }: Pick<StockRow, 'daysLeft'>, nearDays: number) =>
  daysLeft !== null && daysLeft < nearDays;

/** Lô cận hạn và lô đã hết hạn còn trên kệ, gần hết hạn nhất lên đầu. */
export const nearExpiry = (rows: StockRow[], nearDays: number) =>
  rows.filter((r) => isNear(r, nearDays)).sort((a, b) => a.daysLeft! - b.daysLeft!);

const matches = (item: StockItem, text: string) =>
  [itemName(item), item.sku, item.barcode].some((part) => plain(part).includes(text));

type StockFilter = { text: string; industry: Industry | null; nearOnly: boolean; nearDays: number };

export function filterRows(rows: StockRow[], { text, industry, nearOnly, nearDays }: StockFilter) {
  const wanted = plain(text);
  return rows.filter(
    (r) =>
      (!industry || r.item.industry === industry) &&
      (!nearOnly || isNear(r, nearDays)) &&
      (!wanted || matches(r.item, wanted) || plain(r.lotNo ?? '').includes(wanted)),
  );
}

/** Món chưa từng có tồn ở nơi này. Có rồi thì tồn chỉ đổi qua bán, nhận hàng và kiểm kê (FR-INV-03). */
export function openable({ items, balances }: StockData, placeId: string) {
  const stocked = new Set(balances.filter((b) => b.placeId === placeId).map((b) => b.itemId));
  return items.filter((item) => !item.hidden && !stocked.has(item.id));
}

export function searchItems(items: StockItem[], text: string) {
  const wanted = plain(text);
  return wanted ? items.filter((item) => matches(item, wanted)) : [];
}

/** Món để thêm khi bấm Enter: khớp đúng mã, hoặc chỉ còn một món. Máy quét mã vạch gõ xong mã thì bấm Enter. */
export function onlyMatch(found: StockItem[], text: string) {
  const code = text.trim().toLowerCase();
  return found.find((i) => [i.barcode, i.sku.toLowerCase()].includes(code)) ?? (found.length === 1 ? found[0] : null);
}

/** "12" → 12, tối đa 5 chữ số. Ô trống là null. */
export function parseCount(text: string) {
  const only = text.replace(/\D/g, '').slice(0, 5);
  return only ? Number(only) : null;
}

export type LineErrors = Partial<Record<'quantity' | 'unitCost' | 'lotNo' | 'expiry', string>>;

const lotKey = (line: OpeningDraft) => line.lotNo.trim().toUpperCase();

/** Lỗi của một dòng tồn đầu kỳ. `others` là các dòng còn lại trong bảng. */
export function checkLine(line: OpeningDraft, item: StockItem, others: OpeningDraft[], today: string): LineErrors {
  const errors: LineErrors = {};
  if (!line.quantity) errors.quantity = 'Hãy nhập số lượng';
  if (line.unitCost === null) errors.unitCost = 'Hãy nhập giá vốn';
  if (item.industry !== 'cosmetic') return errors;
  if (!lotKey(line)) errors.lotNo = 'Hãy nhập số lô';
  else if (others.some((o) => o.itemId === line.itemId && lotKey(o) === lotKey(line)))
    errors.lotNo = 'Lô này đã nhập hai lần';
  const expiry = parseDate(line.expiry);
  if (!expiry) errors.expiry = 'Hãy nhập hạn dùng đủ ngày, tháng, năm';
  else if (expiry <= today) errors.expiry = 'Lô này đã hết hạn, không nhập được';
  return errors;
}
