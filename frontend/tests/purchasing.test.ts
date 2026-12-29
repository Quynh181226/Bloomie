import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  checkCount,
  checkOrder,
  checkSupplier,
  countFrom,
  countRows,
  differences,
  findOrders,
  lastPrice,
  ordersOf,
  toReceiptLines,
} from '../src/features/purchasing/rules.ts';
import type { CountDraft, Order, Purchasing, Receipt } from '../src/features/purchasing/types.ts';
import type { StockItem } from '../src/features/stock/types.ts';

const TODAY = '2026-12-22';
const item = (id: string, product: string, industry: StockItem['industry']): StockItem => ({
  id, sku: id.toUpperCase(), barcode: id, product, industry, minStock: 5, hidden: false,
});
const SWEATER = item('len', 'Áo len', 'fashion');
const CREAM = item('kcn', 'Kem chống nắng', 'cosmetic');
const LIPSTICK = item('son', 'Son lì', 'cosmetic');
const ITEMS = new Map([SWEATER, CREAM, LIPSTICK].map((i) => [i.id, i]));

const order = (over: Partial<Order> = {}): Order => ({
  id: 'o1', code: 'PO-0060', placeId: 'ch1', supplierId: 's1', status: 'sent', orderedOn: '2026-12-18', expectedOn: '2026-12-22',
  note: '', cancelReason: '', reorderOf: null, lines: [{ itemId: 'len', ordered: 12, received: 0, price: 210_000 }], ...over,
});
const CREAM_ORDER = order({ lines: [{ itemId: 'kcn', ordered: 200, received: 0, price: 155_000 }] });
const line = (over: Partial<CountDraft>): CountDraft => ({
  key: 1, itemId: 'len', lotNo: '', expiry: '', delivered: 12, rejected: 0, reason: null, decision: null, cost: null, ...over,
});
const check = (lines: CountDraft[], from: Order | null) => countRows(lines, ITEMS, from, TODAY);
const SUPPLIER = { id: 's1', name: 'Mộc Skin Việt Nam', contact: 'Chị Hạnh', phone: '0908', industry: 'cosmetic' as const, address: '', active: true };

test('tìm đơn bằng mã đơn, 3 số cuối hoặc tên nhà cung cấp', () => {
  const orders = [order({ id: 'a', code: 'PO-0060' }), order({ id: 'b', code: 'PO-0161', supplierId: 's2' })];
  const suppliers = [SUPPLIER, { ...SUPPLIER, id: 's2', name: 'Xưởng may Linen Nhà' }];
  const find = (text: string) => findOrders(orders, suppliers, text).map((o) => o.id);
  assert.deepEqual(find('060'), ['a']);
  assert.deepEqual(find('161'), ['b']);
  assert.deepEqual(find('po-0060'), ['a']);
  assert.deepEqual(find('PO0060'), ['a']);
  assert.deepEqual(find('xuong may'), ['b']);
  assert.deepEqual(find(' '), ['a', 'b']);
  assert.deepEqual(find('999'), []);
});

test('mở đơn ra nhận thì điền sẵn số đã đặt, đúng thì chỉ việc xác nhận', () => {
  const lines = countFrom(order(), null);
  assert.deepEqual(lines, [line({ cost: 210_000 })]);
  const [row] = check(lines, order());
  assert.deepEqual([row.accepted, row.question, row.errors], [12, null, {}]);
  assert.deepEqual(differences([row], order()), []);
});

test('giao thiếu, có món rách thì nhập phần còn lại và nêu chỗ lệch', () => {
  const rows = check([line({ delivered: 11, rejected: 1, reason: 'DAMAGED' })], order());
  assert.equal(rows[0].accepted, 10);
  assert.deepEqual(differences(rows, order()), ['Áo len: đặt 12, nhập kho 10, thiếu 2']);
});

test('từ chối thì phải có lý do và không nhiều hơn số giao', () => {
  assert.equal(check([line({ rejected: 1 })], order())[0].errors.reason, 'Hãy chọn lý do từ chối');
  assert.equal(check([line({ rejected: 13, reason: 'DAMAGED' })], order())[0].errors.rejected, 'Từ chối nhiều hơn số giao');
  assert.equal(check([line({ delivered: null })], order())[0].errors.delivered, 'Hãy nhập số đếm được');
});

test('mỹ phẩm nhập kho phải có lô và hạn dùng, từ chối hết thì thôi', () => {
  const cream = { itemId: 'kcn', delivered: 5 };
  assert.deepEqual(Object.keys(check([line(cream)], CREAM_ORDER)[0].errors), ['lotNo', 'expiry']);
  assert.deepEqual(check([line({ ...cream, rejected: 5, reason: 'DAMAGED' })], CREAM_ORDER)[0].errors, {});
  const twice = [1, 2].map((key) => line({ ...cream, key, lotNo: key === 1 ? 'l1' : 'L1 ', expiry: '30/11/2028' }));
  assert.equal(check(twice, CREAM_ORDER)[1].errors.lotNo, 'Lô này đã nhập hai lần');
});

test('lô hết hạn tự từ chối, lô ngắn hạn thì hỏi người nhận', () => {
  const cream = { itemId: 'kcn', delivered: 4, lotNo: 'L1' };
  const [expired] = check([line({ ...cream, expiry: '22/12/2026' })], CREAM_ORDER);
  assert.deepEqual([expired.expired, expired.accepted, expired.rejected, expired.question], [true, 0, 4, null]);
  const at = (expiry: string, decision: CountDraft['decision'] = null) => check([line({ ...cream, expiry, decision })], CREAM_ORDER)[0];
  assert.equal(at('19/02/2027').question?.note, 'Hạn dùng còn 59 ngày, dưới ngưỡng nhận hàng 60 ngày.');
  assert.equal(at('20/02/2027').question, null);
  assert.equal(at('19/02/2027', 'accept').accepted, 4);
  assert.deepEqual([at('19/02/2027', 'reject').accepted, at('19/02/2027', 'reject').reason], [0, 'NEAR_EXPIRY']);
});

test('hàng ngoài đơn và giao thừa đều phải chọn nhận hay từ chối', () => {
  const extra = line({ key: 2, itemId: 'son', delivered: 10, lotNo: 'L0127', expiry: '31/01/2027' });
  const [, son] = check([line({}), extra], order());
  assert.equal(son.question?.title, 'Hàng ngoài đơn: Son lì × 10');
  assert.match(son.question!.note, /Không có trong PO-0060.*còn 40 ngày/);
  assert.equal(check([line({}), { ...extra, decision: 'reject' }], order())[1].accepted, 0);

  const over = (decision: CountDraft['decision']) => check([line({ delivered: 15, decision })], order())[0];
  assert.equal(over(null).question?.title, 'Giao thừa: Áo len × 3');
  assert.equal(over('accept').accepted, 15);
  assert.deepEqual([over('reject').accepted, over('reject').rejected, over('reject').reason], [12, 3, 'OVER_ORDER']);
});

test('vừa ngắn hạn vừa giao thừa thì nói rõ từ chối là trả cả dòng', () => {
  const at = (decision: CountDraft['decision']) =>
    check([line({ itemId: 'kcn', delivered: 15, lotNo: 'L1', expiry: '19/02/2027', decision })], order({ lines: [{ itemId: 'kcn', ordered: 12, received: 0, price: 1 }] }))[0];
  assert.match(at(null).question!.title, /^Hạn dùng ngắn/);
  assert.match(at(null).question!.note, /còn 59 ngày.*thừa 3.*Từ chối là trả cả 15/);
  assert.deepEqual([at('reject').accepted, at('reject').reason], [0, 'NEAR_EXPIRY']);
});

test('giao thừa chia hai lô thì chỉ hỏi một lần, và gửi lên server cả hai dòng đều nhận', () => {
  const from = order({ lines: [{ itemId: 'kcn', ordered: 12, received: 0, price: 1 }] });
  const lots = [line({ itemId: 'kcn', delivered: 10, lotNo: 'A', expiry: '30/11/2028' }), line({ key: 2, itemId: 'kcn', delivered: 5, lotNo: 'B', expiry: '30/11/2028' })];
  assert.deepEqual(check(lots, from).map((r) => !!r.question), [false, true]);
  const sent = toReceiptLines(check([lots[0], { ...lots[1], decision: 'accept' }], from), true);
  assert.deepEqual(sent.map((l) => [l.delivered, l.rejected, l.decision]), [[10, 0, 'accept'], [5, 0, 'accept']]);
});

test('không có đơn đặt thì không hỏi ngoài đơn, và Nhân viên không gửi giá', () => {
  const [row] = check([line({ delivered: 4 })], null);
  assert.equal(row.question, null);
  assert.deepEqual(toReceiptLines([row], true), [
    { itemId: 'len', lotNo: null, expiry: null, delivered: 4, rejected: 0, reason: null, decision: null, cost: null },
  ]);
});

test('lưu nháp thì giữ nguyên số đang gõ, mở lại đếm tiếp', () => {
  const typed = line({ itemId: 'kcn', delivered: 6, rejected: 1, reason: 'DAMAGED', lotNo: 'L1', expiry: '30/11/2028', cost: 155_000 });
  const lines = toReceiptLines(check([typed], CREAM_ORDER), false);
  const draft: Receipt = {
    id: 'r1', code: 'PN-0042', placeId: 'ch1', orderId: 'o1', supplierId: 's1', status: 'draft', noOrderReason: '', receiver: '',
    deliverer: '', day: TODAY, lines: lines.map((l, i) => ({ ...l, id: `l${i}`, priceDiffers: false })),
  };
  assert.deepEqual(countFrom(CREAM_ORDER, draft), [typed]);
});

test('chưa điền đủ thì chưa nhập kho được', () => {
  const ready = { reason: '', supplierId: 's1' };
  const problem = (lines: CountDraft[], from: Order | null = order()) => checkCount(check(lines, from), from, ready);
  assert.equal(problem([line({})]), null);
  assert.match(problem([line({ delivered: 0 })])!, /Chưa có món nào được giao/);
  assert.match(problem([line({ delivered: 15 })])!, /Áo len: chọn nhận hay từ chối/);
  assert.match(problem([line({ rejected: 1 })])!, /Áo len: Hãy chọn lý do/);
  assert.match(problem([line({})], null)!, /lý do/);
});

test('soát đơn đặt trước khi gửi', () => {
  const draft = {
    supplierId: 's1', placeId: 'ch1', orderedOn: '18/12/2026', expectedOn: '22/12/2026', note: '',
    lines: [{ itemId: 'len', quantity: 12, price: 210_000 }],
  };
  assert.deepEqual(checkOrder(draft), {});
  assert.deepEqual(checkOrder({ ...draft, expectedOn: '' }), {}, 'chưa hẹn ngày về thì để trống được');
  assert.equal(checkOrder({ ...draft, supplierId: null }).supplierId, 'Cần chọn nhà cung cấp');
  assert.equal(checkOrder({ ...draft, expectedOn: '17/12/2026' }).expectedOn, 'Không được trước ngày đặt');
  assert.ok(checkOrder({ ...draft, lines: [] }).lines);
  assert.ok(checkOrder({ ...draft, lines: [{ itemId: 'len', quantity: 0, price: 1 }] }).lines);
  assert.ok(checkOrder({ ...draft, lines: [{ itemId: 'len', quantity: 1, price: null }] }).lines);
});

test('tên nhà cung cấp không trùng', () => {
  const draft = { ...SUPPLIER, name: ' mộc skin  việt nam ' };
  assert.equal(checkSupplier(draft, [SUPPLIER]).name, 'Đã có “Mộc Skin Việt Nam”');
  assert.deepEqual(checkSupplier(draft, [SUPPLIER], 's1'), {});
  assert.equal(checkSupplier({ ...draft, name: ' ' }, []).name, 'Hãy nhập tên nhà cung cấp');
});

test('giá đặt gợi ý lấy từ đơn gần nhất, số đơn không tính đơn hủy', () => {
  const orders = [
    order({ id: 'a', orderedOn: '2026-11-01', lines: [{ itemId: 'len', ordered: 1, received: 1, price: 190_000 }] }),
    order({ id: 'b', orderedOn: '2026-12-01' }),
    order({ id: 'c', orderedOn: '2026-12-20', status: 'cancelled' }),
  ];
  assert.equal(lastPrice(orders, 'len'), 210_000);
  assert.equal(lastPrice(orders, 'kcn'), null);
  const data = { orders } as Purchasing;
  assert.deepEqual(ordersOf(data, 's1'), { count: 2, last: '2026-12-01' });
  assert.deepEqual(ordersOf(data, 's9'), { count: 0, last: null });
});
