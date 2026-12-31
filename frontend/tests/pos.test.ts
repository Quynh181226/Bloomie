import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addItem, addProblem, approved, emptyCart, fromHeld, groupProducts, lotsOf, needsApproval, onlyItem, overStock, searchSale, setQuantity,
  shortcutOf, toDraft, totals,
} from '../src/features/pos/rules.ts';
import type { Cart, HeldOrder, SaleItem } from '../src/features/pos/types.ts';

const item = (id: string, price: number, more: Partial<SaleItem> = {}): SaleItem => ({
  id, productId: id, product: id, sku: id.toUpperCase(), barcode: `89${id.length}`, category: 'Áo', industry: 'fashion', price, available: 10, lots: [], ...more,
});
const LINEN = item('linen', 349_000, { productId: 'ao', product: 'Áo sơ mi Linen', sku: 'ASM-TR-M', barcode: '8930000000012', color: 'Trắng', size: 'M', available: 12 });
const LINEN_S = { ...LINEN, id: 'linen-s', sku: 'ASM-TR-S', barcode: '8930000000029', size: 'S', available: 30 };
const CREAM = item('kem', 289_000, {
  product: 'Kem chống nắng', sku: 'KCN-50', barcode: '8930000000036', volume: '50 ml', category: 'Chống nắng', industry: 'cosmetic', available: 5,
  lots: [{ lotNo: 'B', expiry: '2027-03-01', available: 2 }, { lotNo: 'C', expiry: '2028-09-01', available: 3 }],
});
const ITEMS = [LINEN, LINEN_S, CREAM];
const cartOf = (lines: [string, number][], more: Partial<Cart> = {}): Cart => ({
  ...emptyCart('vy'), lines: lines.map(([itemId, quantity]) => ({ itemId, quantity, discount: null })), ...more,
});

test('quét cùng một mã hai lần thì tăng số lượng, không thêm dòng (US-POS-01 AC1)', () => {
  const cart = addItem(addItem(emptyCart('vy'), 'linen'), 'linen');
  assert.deepEqual(cart.lines.map((l) => [l.itemId, l.quantity]), [['linen', 2]]);
  assert.equal(totals(cart, ITEMS).total, 698_000);
});

test('giảm số lượng về 0 thì bỏ dòng', () => {
  assert.deepEqual(setQuantity(cartOf([['linen', 1], ['kem', 1]]), 'linen', 0).lines.map((l) => l.itemId), ['kem']);
});

test('tìm theo tên không dấu, SKU, mã vạch; quét đúng mã thì ra đúng một món (FR-PRD-06)', () => {
  assert.deepEqual(searchSale(ITEMS, 'ao so mi').map((i) => i.id), ['linen', 'linen-s']);
  assert.deepEqual(searchSale(ITEMS, 'kcn').map((i) => i.id), ['kem']);
  assert.equal(onlyItem(ITEMS, ' 8930000000029 ')?.id, 'linen-s');
  assert.equal(onlyItem(ITEMS, 'asm-tr-m')?.id, 'linen');
  assert.equal(onlyItem(ITEMS, 'kem chong')?.id, 'kem');
  assert.equal(onlyItem(ITEMS, 'linen'), null);
  assert.equal(onlyItem(ITEMS, '8939999999999'), null);
});

test('tìm trong 600 SKU dưới 300 ms (NFR-01)', () => {
  const many = Array.from({ length: 600 }, (_, i) => item(`sp${i}`, 1000, { product: `Áo khoác số ${i}` }));
  const start = performance.now();
  assert.equal(searchSale(many, 'khoac so 59').length, 11);
  assert.ok(performance.now() - start < 300);
});

test('hết hàng thì không thêm được, còn hàng thì được', () => {
  assert.match(addProblem({ ...LINEN, available: 0 }, 0)!, /hết hàng/);
  assert.equal(addProblem(LINEN, 0), null);
  assert.equal(addProblem({ ...LINEN, available: 0 }, 2), null);
});

test('vượt số còn bán được thì chỉ ra món và số tối đa (US-POS-01 AC2)', () => {
  assert.deepEqual(overStock(cartOf([['linen', 13], ['kem', 1]]), ITEMS, null), [{ itemId: 'linen', left: 12 }]);
  assert.deepEqual(overStock(cartOf([['linen', 12]]), ITEMS, null), []);
});

const HELD: HeldOrder = {
  id: 'dc1', savedAt: '2026-12-30T01:20:00Z', salesEmployeeId: 'minh', approvalId: null, orderDiscount: 0, total: 1_156_000,
  lines: [{ variantId: 'kem', quantity: 4, lineDiscount: 0, lots: [{ lotNo: 'A', expiry: '2027-01-15', available: 4 }] }],
};

test('đơn chờ lấy lại: hàng đang giữ tính cho chính nó (SM-02)', () => {
  const { cart, missing } = fromHeld(HELD, ITEMS);
  assert.equal(missing, 0);
  assert.equal(cart.heldId, 'dc1');
  assert.equal(cart.advisorId, 'minh');
  // Còn 5 ngoài kệ cộng 4 đang giữ.
  assert.deepEqual(overStock(setQuantity(cart, 'kem', 9), ITEMS, HELD), []);
  assert.deepEqual(overStock(setQuantity(cart, 'kem', 10), ITEMS, HELD), [{ itemId: 'kem', left: 9 }]);
});

test('món không còn bán thì bỏ khỏi đơn chờ và báo lại', () => {
  const { cart, missing } = fromHeld({ ...HELD, lines: [...HELD.lines, { variantId: 'da-an', quantity: 1, lineDiscount: 0, lots: [] }] }, ITEMS);
  assert.equal(missing, 1);
  assert.equal(cart.lines.length, 1);
});

test('lô hạn gần nhất đi trước, thiếu thì lấy tiếp lô sau (BR-03)', () => {
  const lots = (n: number, held: HeldOrder | null = null) => lotsOf(CREAM, n, held).map((l) => `${l.lotNo}${l.quantity}`);
  assert.deepEqual(lots(1), ['B1']);
  assert.deepEqual(lots(3), ['B2', 'C1']);
  assert.deepEqual(lots(5, HELD), ['A4', 'B1']);
  assert.deepEqual(lotsOf(LINEN, 3, null), []);
});

test('giảm theo dòng và cả đơn, cần thanh toán ra đúng (TC-POS-04-05, W-10)', () => {
  const line = cartOf([['linen', 1], ['kem', 1]]);
  line.lines[0].discount = { kind: 'money', value: 49_000 };
  assert.deepEqual(totals(line, ITEMS), { subtotal: 638_000, lineDiscounts: 49_000, orderDiscount: 0, discount: 49_000, total: 589_000 });
  const order = cartOf([['linen', 1], ['kem', 1]], { discount: { kind: 'percent', value: 15 } });
  assert.equal(totals(order, ITEMS).discount, 95_700);
  assert.equal(totals(order, ITEMS).total, 542_300);
});

test('tiền giảm không bao giờ hơn tiền hàng (FR-POS-05)', () => {
  const cart = cartOf([['linen', 1]], { discount: { kind: 'money', value: 500_000 } });
  assert.equal(totals(cart, ITEMS).total, 0);
});

test('đúng ngưỡng thì chưa cần duyệt, trên ngưỡng mới cần (US-POS-02 AC1, AC2)', () => {
  const million = [item('m', 1_000_000)];
  const off = (value: number, kind: 'money' | 'percent' = 'money') => cartOf([['m', 1]], { discount: { kind, value } });
  assert.equal(needsApproval(off(100_000), million, 10), false);
  assert.equal(needsApproval(off(120_000), million, 10), true);
  assert.equal(needsApproval(off(9, 'percent'), million, 10), false);
  assert.equal(needsApproval(off(9, 'percent'), million, 8), true);
  // Giá lẻ: đúng 10% không được làm tròn lên thành quá 10%.
  assert.equal(needsApproval(cartOf([['l', 1]], { discount: { kind: 'percent', value: 10 } }), [item('l', 345_555)], 10), false);
});

test('đổi giỏ sau khi duyệt thì phải duyệt lại, đổi thứ tự thì không (US-POS-02 AC3)', () => {
  const cart = cartOf([['linen', 1], ['kem', 1]], { discount: { kind: 'percent', value: 15 } });
  const ok = approved(cart, 'd1', ITEMS);
  assert.equal(toDraft(ok, ITEMS).approvalId, 'd1');
  assert.equal(toDraft({ ...ok, lines: [...ok.lines].reverse() }, ITEMS).approvalId, 'd1');
  assert.equal(toDraft(setQuantity(ok, 'kem', 0), ITEMS).approvalId, null);
  assert.equal(toDraft({ ...ok, discount: { kind: 'percent', value: 16 } }, ITEMS).approvalId, null);
  assert.equal(toDraft(ok, [{ ...LINEN, price: 379_000 }, CREAM]).approvalId, null);
});

test('đơn chờ đã duyệt giữ lượt duyệt, trừ khi giá đã đổi', () => {
  const held = { ...HELD, approvalId: 'd1', orderDiscount: 200_000, total: 956_000 };
  assert.equal(toDraft(fromHeld(held, ITEMS).cart, ITEMS).approvalId, 'd1');
  const dearer = [{ ...CREAM, price: 299_000 }];
  assert.equal(toDraft(fromHeld(held, dearer).cart, dearer).approvalId, null);
});

test('thẻ hàng gộp biến thể, cộng số còn bán được', () => {
  const [linen, cream] = groupProducts(ITEMS);
  assert.deepEqual([linen.name, linen.options, linen.available, linen.price], ['Áo sơ mi Linen', '2 size · 1 màu', 42, 349_000]);
  assert.equal(cream.options, '50 ml');
});

test('phím tắt không bắt khi giữ Ctrl, Alt', () => {
  const press = (key: string, more = {}) => shortcutOf({ key, ctrlKey: false, altKey: false, metaKey: false, ...more });
  assert.equal(press('F3'), 'search');
  assert.equal(press('F9'), 'pay');
  assert.equal(press('F10'), 'hold');
  assert.equal(press('F4'), 'held');
  assert.equal(press('F4', { altKey: true }), null);
  assert.equal(press('a'), null);
});
