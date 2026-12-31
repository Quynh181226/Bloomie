import { isoDate } from '../features/products/rules.ts';
import { lotsOf, MAX_HELD, optionOf } from '../features/pos/rules.ts';
import type { CashShift, Draft, HeldOrder, PosService, SaleItem } from '../features/pos/types.ts';
import { ApiError } from '../lib/api.ts';
import type { StockService } from '../features/stock/types.ts';
import type { CatalogService } from '../features/products/types.ts';

/** DỮ LIỆU GIẢ: Quầy 01 ở Cửa hàng 1 có ca thu ngân của Vy, các nơi khác chưa mở ca. */
const SHIFT: CashShift = { id: 'ca1', cashierId: 'e3', status: 'OPEN', openedAt: new Date().toISOString() };
const ON_DUTY = [
  { id: 'e3', name: 'Phạm Thảo Vy' },
  { id: 'e4', name: 'Trần Minh Anh' },
  { id: 'e5', name: 'Nguyễn Thu Hà' },
];
/** Thứ tự ở tab Hay bán của Figma W-10. */
const POPULAR = ['Áo sơ mi Linen', 'Kem chống nắng', 'Váy hoa midi', 'Son lì', 'Quần ống suông', 'Túi đeo chéo bán nguyệt'];
const DISCOUNT_PCT = 10;

const refuse = (status: number, code: string, detail: string) => new ApiError(status, { code, detail });

/** Trả lời như commerce-service. Giữ trong bộ nhớ, tải lại trang là về ban đầu. */
export function createMockPos(catalog: Pick<CatalogService, 'load'>, stock: Pick<StockService, 'load'>, delay = 0) {
  const wait = () => new Promise((done) => setTimeout(done, delay));
  let held: (HeldOrder & { requestId: string })[] = [];
  const usedTokens = new Set<string>();
  let lastId = 0;

  async function goods(placeId: string): Promise<SaleItem[]> {
    const [{ products, categories }, { balances }] = await Promise.all([catalog.load(), stock.load(true)]);
    const today = isoDate(new Date());
    const here = balances.filter((b) => b.placeId === placeId && (!b.expiry || b.expiry > today));
    const kept = held.flatMap((o) => o.lines);
    return products.filter((p) => !p.hidden).flatMap((p) => {
      const category = categories.find((c) => c.id === p.categoryId)!;
      return p.variants.map((v): SaleItem => {
        const own = here.filter((b) => b.itemId === v.sku);
        const keptLines = kept.filter((l) => l.variantId === v.sku);
        const keptOf = (lotNo: string) => keptLines.flatMap((l) => l.lots).filter((l) => l.lotNo === lotNo).reduce((n, l) => n + l.available, 0);
        return {
          ...v, id: v.sku, productId: p.id, product: p.name, category: category.name, industry: category.industry,
          available: own.reduce((n, b) => n + b.onHand - b.reserved, 0) - keptLines.reduce((n, l) => n + l.quantity, 0),
          lots: own
            .flatMap((b) => (b.lotNo && b.expiry ? [{ lotNo: b.lotNo, expiry: b.expiry, available: b.onHand - b.reserved - keptOf(b.lotNo) }] : []))
            .filter((l) => l.available > 0)
            .sort((a, b) => a.expiry.localeCompare(b.expiry)),
        };
      });
    });
  }

  return {
    /** `employeeId` là người vừa nhập PIN. */
    open(employeeId: string, placeId: string): PosService {
      const shift = placeId === 'ch1' ? SHIFT : null;

      function requireShift() {
        if (!shift) throw refuse(409, 'SHIFT_NOT_OPEN', 'Quầy chưa có ca thu ngân đang mở.');
        if (shift.cashierId !== employeeId) {
          throw refuse(409, 'SHIFT_OF_ANOTHER', 'Quầy đang có ca của người khác. Người đó đóng ca rồi bạn mở ca mới nhé.');
        }
      }

      return {
        async shift() {
          await wait();
          return shift;
        },
        async counter() {
          const items = await goods(placeId);
          const popular = POPULAR.flatMap((name) => items.find((i) => i.product === name)?.productId ?? []);
          return { discountPct: DISCOUNT_PCT, items, popular };
        },
        async advisors() {
          await wait();
          return ON_DUTY;
        },
        async held() {
          return held.map(({ requestId: _, ...order }) => order);
        },
        async hold(draft: Draft, id) {
          await wait();
          requireShift();
          const before = held.find((o) => (id ? o.id === id : o.requestId === draft.requestId));
          if (id && !before) throw refuse(409, 'ORDER_CHANGED', 'Đơn chờ này không còn nữa.');
          const advisor = draft.salesEmployeeId;
          if (advisor !== employeeId && advisor !== before?.salesEmployeeId && !ON_DUTY.some((p) => p.id === advisor)) {
            throw refuse(422, 'ADVISOR_NOT_ON_DUTY', 'Người tư vấn phải đang trong ca. Bạn chọn người khác nhé.');
          }
          if (!before && held.length >= MAX_HELD) {
            throw refuse(422, 'TOO_MANY_HELD', `Mỗi máy giữ tối đa ${MAX_HELD} đơn chờ. Bạn bán hoặc xóa bớt một đơn trước nhé.`);
          }
          const items = await goods(placeId);
          const lines = draft.lines.map((l) => {
            const item = items.find((i) => i.id === l.variantId)!;
            const left = item.available + (before?.lines.find((b) => b.variantId === l.variantId)?.quantity ?? 0);
            if (l.quantity > left) {
              throw refuse(409, 'STOCK_NOT_ENOUGH', `${item.product} · ${optionOf(item)}${left ? ` chỉ còn bán được ${left}.` : ' đã hết hàng để bán.'}`);
            }
            const lots = lotsOf(item, l.quantity, before ?? null).map(({ quantity, ...lot }) => ({ ...lot, available: quantity }));
            return { variantId: l.variantId, quantity: l.quantity, lineDiscount: l.lineDiscount, lots };
          });
          const amount = draft.lines.reduce((sum, l) => sum + l.quantity * l.unitPrice - l.lineDiscount, 0);
          const order = {
            id: before?.id ?? `dc${++lastId}`,
            requestId: before?.requestId ?? draft.requestId,
            savedAt: before?.savedAt ?? new Date().toISOString(),
            salesEmployeeId: advisor,
            approvalId: draft.approvalId,
            orderDiscount: draft.orderDiscount,
            total: amount - draft.orderDiscount,
            lines,
          };
          held = before ? held.map((o) => (o === before ? order : o)) : [...held, order];
          return order.id;
        },
        async drop(id) {
          await wait();
          requireShift();
          held = held.filter((o) => o.id !== id);
        },
        /** Mã duyệt giả có dạng duyet:mã-người:số. */
        async approve(token) {
          await wait();
          const approver = token.split(':')[1];
          if (approver === employeeId) throw refuse(422, 'SELF_APPROVAL', 'Bạn không tự duyệt được giảm giá của mình. Nhờ Quản lý khác nhập PIN nhé.');
          if (usedTokens.has(token)) throw refuse(422, 'APPROVAL_INVALID', 'Lượt duyệt này không còn dùng được. Nhờ Quản lý nhập PIN lại nhé.');
          usedTokens.add(token);
          return `gg${usedTokens.size}`;
        },
        async renew() {},
        resume() {},
      };
    },
  };
}
