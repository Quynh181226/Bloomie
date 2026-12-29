import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  type Back, type Bill, type BillLine, checkBank, isFault, leftToReturn, refundFor, refundOf, returnedState, swapOf, ticketNote, ticketStatus, ticketSteps,
} from '../src/features/shop/returns.ts';
import type { ReturnDraft, ReturnTicket, ShopState } from '../src/features/shop/types.ts';
import { createSaved } from '../src/lib/saved.ts';
import { sampleOrders, sampleShop } from '../src/mocks/shop-orders.ts';
import { createMockShop, EMPTY_SHOP } from '../src/mocks/shop-service.ts';

const line = (price: number, paid = price, more: Partial<BillLine> = {}): BillLine => ({ price, qty: 1, paid, ...more });
const [AO, VAY, SON, KEM, TUI] = [349_000, 459_000, 199_000, 289_000, 459_000];
/** Mã giảm 10% cho đơn từ 500.000đ. */
const tenOff = (...prices: number[]): Bill => ({ lines: prices.map((p) => line(p, p * 0.9)), min: 500_000 });
const back = (at: number, fault = false): Back => ({ line: at, qty: 1, fault });

// Chín ví dụ trong docs/03-analysis/returns-and-refunds.md mục 2.
const CASES: [name: string, bill: Bill, backs: Back[], refund: number][] = [
  ['R-01 không giảm, trả áo', { lines: [line(AO), line(KEM)] }, [back(0)], 349_000],
  ['R-02 túi giảm riêng, trả túi', { lines: [line(TUI, 419_000, { off: 40_000 }), line(SON, 398_000, { qty: 2 })] }, [back(0)], 419_000],
  ['R-03 mã 10%, phần giữ lại còn đủ mức', tenOff(AO, VAY, SON), [back(0)], 314_100],
  ['R-04 mã 10%, phần giữ lại tụt dưới mức', tenOff(AO, KEM), [back(1)], 225_200],
  ['R-05 như R-04 nhưng kem hỏng vòi', tenOff(AO, KEM), [back(1, true)], 260_100],
  ['R-06 giảm thẳng 50.000đ cả đơn', { lines: [line(AO, 321_600), line(KEM, 266_400)] }, [back(0)], 321_600],
  ['R-07 hai son, cây thứ hai nửa giá', { lines: [line(SON, 298_500, { qty: 2, pair: true })] }, [back(0)], 99_500],
  ['R-08 trả kem, giữ lại túi vải tặng', { lines: [line(VAY), line(KEM)], gift: 59_000 }, [back(1)], 230_000],
  ['R-09 trả cả hai món', tenOff(AO, KEM), [back(0), back(1)], 574_200],
];
for (const [name, bill, backs, refund] of CASES) {
  test(`${name}: hoàn ${refund}`, () => assert.equal(refundOf(bill, backs).amount, refund));
}

test('trả nhiều lần thì cộng dồn, không vượt số đã trả và không âm', () => {
  const bill = tenOff(AO, VAY, SON);
  const first = refundOf(bill, [back(0)]).amount;
  const second = refundOf(bill, [back(0), back(1)]).amount - first;
  // Lần hai chỉ còn son 199.000, mã hết tác dụng.
  assert.equal(first + second, 906_300 - 199_000);
  assert.equal(refundOf(bill, [back(0), back(1), back(2)]).amount, 906_300);
  // Trả món rẻ làm mất mã lớn: phần giữ lại giá thường còn cao hơn số đã trả.
  assert.equal(refundOf({ lines: [line(490_000, 392_000), line(20_000, 16_000)], min: 500_000 }, [back(1)]).amount, 0);
  // Hàng lỗi không làm mất quà và không làm mất mức của mã ở lần trả sau.
  assert.equal(refundOf({ lines: [line(VAY), line(KEM)], gift: 59_000 }, [back(1, true)]).amount, KEM);
  assert.equal(refundOf(tenOff(AO, SON, KEM), [back(2, true), back(1)]).lostPromo, false);
});

const NOW = new Date();
const newShop = (state: ShopState = { ...EMPTY_SHOP, orders: sampleOrders(NOW) }) => {
  const saved = createSaved<ShopState>('test', state, () => null);
  return { saved, shop: createMockShop(saved) };
};
const bank = { bank: 'Ngân hàng mẫu', owner: 'MAI LAN', account: '0112 2334 4471' };
const draft = (change: Partial<ReturnDraft> = {}): ReturnDraft => ({
  order: 'DO-0131', kind: 'refund', reason: 'mind', items: [{ line: 0, qty: 1 }], photos: [], way: 'store', bank, ...change,
});
const ticketOf = (result: { ticket: ReturnTicket } | { error: string }) => {
  assert.ok('ticket' in result, 'error' in result ? result.error : '');
  return result.ticket;
};
const errorOf = (result: { ticket: ReturnTicket } | { error: string }) => ('error' in result ? result.error : null);

test('đơn DO-0131: trả váy thì mã hết tác dụng, hoàn 409.000đ như Figma', async () => {
  const { saved, shop } = newShop();
  const order = saved.get().orders.find((o) => o.code === 'DO-0131')!;
  const result = refundFor(order, [], [{ line: 0, qty: 1 }], 'mind');
  assert.deepEqual([result.paid, result.kept, result.lostPromo, result.amount], [608_000, [0, 199_000], true, 409_000]);
  assert.equal(refundFor(order, [], [{ line: 0, qty: 1 }], 'defect').amount, 424_100);

  const first = ticketOf(await shop.sendReturn(draft()));
  assert.deepEqual([first.code, first.status, first.amount, first.bank?.last4], ['TH-0039', 'pending', 409_000, '4471']);
  assert.ok(!JSON.stringify(saved.get()).includes('01122334'), 'không giữ số tài khoản đầy đủ');
  // Trả nốt son: hai phiếu cộng lại đúng bằng số đã trả.
  const second = ticketOf(await shop.sendReturn(draft({ items: [{ line: 1, qty: 1 }] })));
  assert.deepEqual([second.code, first.amount + second.amount], ['TH-0040', 608_000]);
});

test('R-11, hạn đổi trả: nhận 6 ngày trước còn gửi được, 8 ngày trước thì không', async () => {
  const received = (days: number) => {
    const { saved, shop } = newShop();
    const at = new Date(Date.now() - days * 86_400_000).toISOString();
    saved.set({ ...saved.get(), orders: saved.get().orders.map((o) => (o.code === 'DO-0131' ? { ...o, times: { ...o.times, completed: at } } : o)) });
    return shop.sendReturn(draft());
  };
  assert.equal(ticketOf(await received(6)).status, 'pending');
  assert.equal(errorOf(await received(8)), 'Đơn này đã hết hạn đổi trả.');
  const { shop } = newShop();
  assert.equal(errorOf(await shop.sendReturn(draft({ order: 'DO-0146' }))), 'Đơn này đã hết hạn đổi trả.');
});

test('R-16 món đã có phiếu thì khóa, hủy phiếu thì mở lại', async () => {
  const { saved, shop } = newShop();
  const { code } = ticketOf(await shop.sendReturn(draft()));
  assert.equal(errorOf(await shop.sendReturn(draft())), 'Món này đã có phiếu đổi trả khác.');
  const order = saved.get().orders.find((o) => o.code === 'DO-0131')!;
  assert.deepEqual(leftToReturn(order, saved.get().returns), [0, 1]);
  assert.equal((await shop.cancelReturn(code))?.status, 'cancelled');
  assert.deepEqual(leftToReturn(order, saved.get().returns), [1, 1]);
});

test('R-17 thiếu tài khoản nhận tiền hoặc thiếu ảnh hàng lỗi thì chặn', async () => {
  const { shop } = newShop();
  assert.deepEqual(Object.keys(checkBank({ bank: '', owner: ' ', account: '' })), ['bank', 'owner', 'account']);
  assert.deepEqual(checkBank(bank), {});
  assert.equal(errorOf(await shop.sendReturn(draft({ bank: { ...bank, account: '' } }))), 'Còn thiếu tài khoản nhận tiền.');
  assert.equal(errorOf(await shop.sendReturn(draft({ reason: 'defect' }))), 'Hàng lỗi hoặc giao nhầm cần ít nhất một ảnh.');
  assert.ok(isFault('wrong') && !isFault('fit'));
});

test('đổi món: giữ sẵn món mới, chênh giá đúng chiều, rẻ hơn một nửa thì không đổi', async () => {
  const { saved, shop } = newShop();
  const swap = (slug: string, variant: string, more = {}) => shop.sendReturn(draft({ kind: 'exchange', reason: 'fit', bank: undefined, items: [{ line: 0, qty: 1, to: { slug, variant } }], ...more }));
  const same = ticketOf(await swap('vay-hoa-midi', 'Hồng / M'));
  assert.deepEqual([same.code, same.amount, same.bank], ['DH-0021', 0, undefined]);
  assert.deepEqual(saved.get().taken, { 'vay-hoa-midi|Hồng / M': 1 });
  await shop.cancelReturn(same.code);
  assert.deepEqual(saved.get().taken, { 'vay-hoa-midi|Hồng / M': 0 });

  assert.equal(ticketOf(await swap('dam-hai-day-satin', 'Đen / S')).amount, -70_000);
  await shop.cancelReturn('DH-0022');
  assert.equal(errorOf(await swap('ao-so-mi-linen', 'Trắng / S')), 'Còn thiếu tài khoản nhận tiền.');
  assert.equal(ticketOf(await swap('ao-so-mi-linen', 'Trắng / S', { bank })).amount, 110_000);
  await shop.cancelReturn('DH-0023');
  assert.match(errorOf(await swap('son-li', '04 Nâu', { bank }))!, /rẻ hơn một nửa/);
  assert.equal(errorOf(await swap('vay-hoa-midi', 'Hồng / S')), 'Chọn món muốn đổi sang.');
  assert.deepEqual([swapOf(400, 200).tooCheap, swapOf(400, 199).tooCheap, swapOf(100, 150, 2).diff], [false, true, 100]);
});

test('phiếu mẫu: nhãn, câu báo và các mốc khớp từng trạng thái', async () => {
  const now = new Date(2026, 11, 25, 9);
  const state = sampleShop(now);
  const { shop } = newShop(state);
  const get = (code: string) => state.returns.find((t) => t.code === code)!;
  assert.deepEqual(state.returns.map((t) => [t.code, ticketStatus(t)]), [
    ['TH-0035', 'Hoàn tất'], ['TH-0036', 'Từ chối'], ['TH-0037', 'Chờ bổ sung'], ['TH-0038', 'Chờ hàng về'], ['DH-0020', 'Đã duyệt'],
  ]);
  assert.equal(ticketNote(get('DH-0020')).text, 'Mang áo sơ mi Linen tới cửa hàng trước hết 29/12, đọc mã DH-0020 tại quầy.');
  assert.deepEqual(ticketSteps(get('TH-0038')).map((s) => [s.label, s.state]), [
    ['Đã gửi yêu cầu', 'done'], ['Cửa hàng đã duyệt', 'done'], ['Mang hàng tới cửa hàng', 'now'], ['Kiểm hàng', 'todo'], ['Hoàn tiền về tài khoản •••• 4471', 'todo'],
  ]);
  assert.ok(ticketSteps(get('TH-0035')).every((s) => s.state === 'done'));
  assert.deepEqual(ticketSteps(get('TH-0036')).map((s) => s.state), ['done', 'failed']);
  // Bốn món của DO-0134: son bị từ chối nên gửi lại được, ba món kia đang khóa.
  const order = state.orders.find((o) => o.code === 'DO-0134')!;
  assert.deepEqual(leftToReturn(order, state.returns), [0, 0, 1, 0]);
  assert.deepEqual(returnedState(state.orders.find((o) => o.code === 'DO-0120')!, state.returns), { all: false, amount: 349_000 });
  assert.equal(returnedState(order, state.returns), null);
  assert.equal((await shop.addReturnPhotos('TH-0037', ['data:image/jpeg;base64,x']))?.status, 'pending');
  assert.equal((await shop.cancelReturn('TH-0035'))?.status, 'done');
});

test('đánh giá: chỉ đơn đã nhận, mỗi món một bài', async () => {
  const { saved, shop } = newShop();
  const drafts = [{ line: 0, stars: 5, text: ' Đẹp ', photos: [] }, { line: 1, stars: 0, text: '', photos: [] }];
  assert.equal(await shop.sendReviews('DO-0146', 'Mai Lan', drafts), 0);
  assert.equal(await shop.sendReviews('DO-0131', 'Mai Lan', drafts), 1);
  assert.equal(await shop.sendReviews('DO-0131', 'Mai Lan', drafts), 0);
  assert.deepEqual(saved.get().reviews.map((r) => [r.slug, r.stars, r.text]), [['vay-hoa-midi', 5, 'Đẹp']]);
});
