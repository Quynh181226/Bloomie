import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  checkLine,
  filterRows,
  isNear,
  itemName,
  lowStock,
  openable,
  searchItems,
  stockRows,
} from '../src/features/stock/rules.ts';
import type { Balance, StockData, StockItem } from '../src/features/stock/types.ts';
import { createMockCatalog } from '../src/mocks/products.ts';
import { createMockStock } from '../src/mocks/stock.ts';

const TODAY = '2026-12-25';

const shirt: StockItem = {
  id: 'ao',
  sku: 'ASM-TR-M',
  barcode: '893001',
  product: 'Áo sơ mi Linen',
  size: 'M',
  color: 'Trắng',
  industry: 'fashion',
  minStock: 5,
  hidden: false,
};
const cream: StockItem = {
  id: 'kem',
  sku: 'KCN-50',
  barcode: '893002',
  product: 'Kem chống nắng',
  volume: '50 ml',
  industry: 'cosmetic',
  minStock: 5,
  hidden: false,
};

const balance = (itemId: string, onHand: number, more: Partial<Balance> = {}): Balance => ({
  placeId: 'ch1',
  itemId,
  lotNo: null,
  expiry: null,
  onHand,
  reserved: 0,
  tester: 0,
  ...more,
});
const data = (balances: Balance[], items = [shirt, cream]): StockData => ({ items, balances, nearDays: 60 });
const rowsOf = (d: StockData, places = ['ch1']) => stockRows(d, places, TODAY);

test('tên món ghi kèm màu, size hoặc dung tích', () => {
  assert.equal(itemName(shirt), 'Áo sơ mi Linen · Trắng / M');
  assert.equal(itemName(cream), 'Kem chống nắng · 50 ml');
  assert.equal(itemName({ ...shirt, size: undefined, color: undefined }), 'Áo sơ mi Linen');
});

test('tồn thực gồm cả tester, khả dụng trừ phần giữ và tester (BR-06, BR-21)', () => {
  const [row] = rowsOf(data([balance('kem', 9, { lotNo: 'L0726', expiry: '2027-02-08', reserved: 1, tester: 1 })], [cream]));
  assert.deepEqual([row.onHand, row.reserved, row.tester, row.available, row.daysLeft], [10, 1, 1, 8, 45]);
});

test('lô hết hạn không còn bán được, kể cả hạn đúng hôm nay (BR-03, BR-29)', () => {
  const rows = rowsOf(
    data([balance('kem', 4, { lotNo: 'A', expiry: TODAY }), balance('kem', 3, { lotNo: 'B', expiry: '2026-12-26' })], [cream]),
  );
  assert.deepEqual(rows.map((r) => r.available), [0, 3]);
});

test('món chưa nhập vẫn hiện một dòng số 0, lô đã bán hết thì thôi', () => {
  const rows = rowsOf(data([balance('kem', 0, { lotNo: 'A', expiry: '2027-05-01' }), balance('kem', 3, { lotNo: 'B', expiry: '2028-05-01' })]));
  assert.deepEqual(rows.map((r) => [r.item.id, r.lotNo, r.available]), [
    ['ao', null, 0],
    ['kem', 'B', 3],
  ]);
});

test('hàng đã ẩn chỉ hiện khi còn tồn', () => {
  const hidden = { ...shirt, hidden: true };
  assert.equal(rowsOf(data([], [hidden])).length, 0);
  assert.equal(rowsOf(data([balance('ao', 2)], [hidden])).length, 1);
  assert.equal(lowStock(rowsOf(data([balance('ao', 2)], [hidden]))).length, 0);
});

test('sắp hết tính riêng từng nơi và cộng mọi lô còn bán được', () => {
  const rows = rowsOf(
    data([
      balance('ao', 5),
      balance('ao', 6, { placeId: 'ch2' }),
      balance('kem', 3, { lotNo: 'A', expiry: '2027-05-01' }),
      balance('kem', 3, { lotNo: 'B', expiry: '2027-06-01' }),
      balance('kem', 9, { placeId: 'ch2', lotNo: 'C', expiry: '2026-12-01' }),
    ]),
    ['ch1', 'ch2'],
  );
  assert.deepEqual(lowStock(rows).map((r) => [r.placeId, r.item.id, r.available]), [
    ['ch2', 'kem', 0],
    ['ch1', 'ao', 5],
  ]);
});

test('cận hạn là còn dưới ngưỡng, lô đã hết hạn cũng phải thấy', () => {
  const at = (expiry: string) => rowsOf(data([balance('kem', 1, { lotNo: 'A', expiry })], [cream]))[0];
  assert.equal(isNear(at('2027-02-22'), 60), true);
  assert.equal(isNear(at('2027-02-23'), 60), false);
  assert.equal(isNear(at('2027-02-23'), 90), true);
  assert.equal(isNear(at('2026-12-01'), 60), true);
  assert.equal(isNear(rowsOf(data([balance('ao', 1)], [shirt]))[0], 60), false);
});

test('lọc theo tên không dấu, SKU, mã vạch, số lô, ngành và cận hạn', () => {
  const rows = rowsOf(data([balance('ao', 9), balance('kem', 9, { lotNo: 'L0726', expiry: '2027-02-08' })]));
  const ids = (filter: Partial<Parameters<typeof filterRows>[1]>) =>
    filterRows(rows, { text: '', industry: null, nearOnly: false, nearDays: 60, ...filter }).map((r) => r.item.id);
  assert.deepEqual(ids({}), ['ao', 'kem']);
  assert.deepEqual(ids({ text: 'chong nang' }), ['kem']);
  assert.deepEqual(ids({ text: 'asm-tr' }), ['ao']);
  assert.deepEqual(ids({ text: '893002' }), ['kem']);
  assert.deepEqual(ids({ text: 'l0726' }), ['kem']);
  assert.deepEqual(ids({ industry: 'fashion' }), ['ao']);
  assert.deepEqual(ids({ nearOnly: true }), ['kem']);
});

test('tồn đầu kỳ chỉ cho món chưa từng có tồn ở nơi đó', () => {
  const d = data([balance('ao', 0)]);
  assert.deepEqual(openable(d, 'ch1').map((i) => i.id), ['kem']);
  assert.deepEqual(openable(d, 'ch2').map((i) => i.id), ['ao', 'kem']);
  assert.deepEqual(searchItems([shirt, cream], 'trang').map((i) => i.id), ['ao']);
  assert.deepEqual(searchItems([shirt, cream], '  '), []);
});

test('dòng nhập thiếu hoặc sai thì chỉ ra đúng ô', () => {
  const line = { key: 1, itemId: 'kem', lotNo: 'L1', expiry: '08/02/2027', quantity: 10, unitCost: 150_000 };
  const others: (typeof line)[] = [];
  assert.deepEqual(checkLine(line, cream, others, TODAY), {});
  assert.deepEqual(Object.keys(checkLine({ ...line, lotNo: ' ', expiry: '', quantity: 0 }, cream, others, TODAY)), [
    'quantity',
    'lotNo',
    'expiry',
  ]);
  assert.match(checkLine({ ...line, expiry: '25/12/2026' }, cream, others, TODAY).expiry!, /hết hạn/);
  assert.match(checkLine({ ...line, expiry: '31/02/2027' }, cream, others, TODAY).expiry!, /ngày/);
  assert.match(checkLine(line, cream, [{ ...line, key: 2, lotNo: 'l1' }], TODAY).lotNo!, /hai lần/);
  assert.deepEqual(Object.keys(checkLine({ ...line, lotNo: '', expiry: '', unitCost: null as never }, shirt, others, TODAY)), ['unitCost']);
});

test('bản giả: nhập tồn đầu kỳ xong thì màn Hàng hóa cũng thấy', async () => {
  const catalog = createMockCatalog();
  const stock = createMockStock(catalog);
  await catalog.addProduct({ name: 'Áo len', categoryId: 'c1', brandId: null, variants: [{ sku: 'AL-S', barcode: '999', size: 'S', price: 1000 }] });
  const item = (await stock.load(true)).items.find((i) => i.sku === 'AL-S')!;
  const open = () => stock.open({ placeId: 'ch1', startDate: TODAY, lines: [{ itemId: item.id, quantity: 12, unitCost: 500 }] });
  await open();
  assert.equal((await catalog.load()).products.find((p) => p.name === 'Áo len')!.available.ch1, 12);
  assert.equal((await stock.load(true)).balances.find((b) => b.itemId === item.id)!.onHand, 12);
  await assert.rejects(open, /đã có tồn/);
});

test('bản giả: tồn từng biến thể cộng lại đúng số ở màn Hàng hóa', async () => {
  const catalog = createMockCatalog();
  const { items, balances } = await createMockStock(catalog).load(true);
  for (const p of (await catalog.load()).products) {
    const ids = new Set(items.filter((i) => i.product === p.name).map((i) => i.id));
    const sum = balances.filter((b) => b.placeId === 'ch1' && ids.has(b.itemId)).reduce((n, b) => n + b.onHand - b.reserved, 0);
    assert.equal(sum, p.available.ch1, p.name);
  }
});
