import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError, reasonOf } from '@/lib/api';

import { approved, emptyCart, fromHeld, isApproved, needsApproval, overStock, toDraft } from './rules';
import type { Cart, CashShift, Counter, HeldOrder, PosService } from './types';

const REFRESH = 60_000;
const RENEW = 5 * 60_000;
const SYNC_AFTER = 400;

type Data = { shift: CashShift | null; counter: Counter; held: HeldOrder[] };

/** Đơn chờ trên server đã giống giỏ chưa. */
const sameAsHeld = (cart: Cart, held: HeldOrder, items: Counter['items']) => {
  const draft = toDraft(cart, items);
  const key = (lines: { variantId: string; quantity: number; lineDiscount: number }[], ...rest: unknown[]) =>
    JSON.stringify([lines.map((l) => [l.variantId, l.quantity, l.lineDiscount]), ...rest]);
  return (
    key(draft.lines, draft.orderDiscount, draft.salesEmployeeId, draft.approvalId) ===
    key(held.lines, held.orderDiscount, held.salesEmployeeId, held.approvalId)
  );
};

/** Giỏ hàng và số liệu của màn bán. Mọi lần gọi server xếp hàng lần lượt, để số tồn luôn khớp với đơn chờ vừa lưu. */
export function useCounter(service: PosService, sellerId: string) {
  const [data, setData] = useState<Data | null>(null);
  const [cart, setCart] = useState(() => emptyCart(sellerId));
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [locked, setLocked] = useState(false);
  const [offline, setOffline] = useState(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const refused = useRef<Cart | null>(null);

  const enqueue = useCallback(<T,>(work: () => Promise<T>): Promise<T> => {
    const next = queue.current.then(work);
    queue.current = next.catch(() => {});
    return next;
  }, []);

  const read = useCallback(async () => {
    const [shift, counter, held] = await Promise.all([service.shift(), service.counter(), service.held()]);
    setData({ shift, counter, held });
    setOffline(false);
  }, [service]);

  /** Hết phiên thì hỏi lại PIN, giỏ vẫn còn. Trả về câu để hiện. */
  const explain = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 401 && e.code !== 'TERMINAL_NOT_REGISTERED') {
      setLocked(true);
      return 'Phiên bán hàng đã hết, bạn nhập lại mã nhé.';
    }
    return reasonOf(e);
  }, []);

  const load = useCallback(
    () =>
      enqueue(read).catch((e) => {
        explain(e);
        setOffline(true);
      }),
    [enqueue, read, explain],
  );

  /** Làm một việc rồi đọc lại số liệu. Trả về null khi xong, hoặc lý do không làm được. */
  const run = useCallback(
    async (work: () => Promise<unknown>): Promise<string | null> => {
      setBusy(true);
      try {
        await enqueue(async () => {
          try {
            await work();
          } finally {
            await read().catch(() => {});
          }
        });
        setNotice('');
        return null;
      } catch (e) {
        const reason = explain(e);
        setNotice(reason);
        return reason;
      } finally {
        setBusy(false);
      }
    },
    [enqueue, read, explain],
  );

  useEffect(() => {
    void load();
    const tick = setInterval(load, REFRESH);
    return () => clearInterval(tick);
  }, [load]);

  // Còn thao tác thì giữ phiên PIN, bỏ quầy 15 phút thì phiên tự hết.
  useEffect(() => {
    let active = true;
    const touch = () => {
      active = true;
    };
    const events = ['pointerdown', 'keydown'];
    events.forEach((name) => window.addEventListener(name, touch, true));
    const tick = setInterval(() => {
      if (active) enqueue(service.renew).catch(explain);
      active = false;
    }, RENEW);
    return () => {
      clearInterval(tick);
      events.forEach((name) => window.removeEventListener(name, touch, true));
    };
  }, [service, enqueue, explain]);

  const items = data?.counter.items ?? [];
  const open = data?.held.find((o) => o.id === cart.heldId) ?? null;
  const over = overStock(cart, items, open);
  const limitPct = data?.counter.discountPct ?? 0;
  const stale = !!open && cart.lines.length > 0 && !over.length && !sameAsHeld(cart, open, items);

  // Đơn chờ đang mở mà đổi món thì báo server ngay, để món bỏ ra bán được cho khách khác (BR-43).
  useEffect(() => {
    if (!stale || !data || refused.current === cart) return;
    const timer = setTimeout(async () => {
      if (await run(() => service.hold(toDraft(cart, data.counter.items), cart.heldId))) refused.current = cart;
    }, SYNC_AFTER);
    return () => clearTimeout(timer);
  }, [stale, cart, data, run, service]);

  async function clear() {
    const { heldId } = cart;
    if (heldId && (await run(() => service.drop(heldId)))) return;
    setCart(emptyCart(sellerId));
    setNotice('');
  }

  return {
    data, cart, items, open, over, notice, busy, locked, offline, limitPct, load, clear, setNotice,
    needsManager: needsApproval(cart, items, limitPct) && !isApproved(cart, items),

    change(next: Cart) {
      setNotice('');
      // Bỏ hết món của đơn chờ thì xóa luôn đơn đó.
      if (!next.lines.length && next.heldId) void clear();
      else setCart(next);
    },
    /** Lưu đơn chờ rồi để trống giỏ. */
    async hold() {
      const failure = await run(() => service.hold(toDraft(cart, items), cart.heldId));
      if (!failure) setCart(emptyCart(sellerId));
      return failure;
    },
    recall(order: HeldOrder) {
      const { cart: next, missing } = fromHeld(order, items);
      setCart(next);
      setNotice(missing ? `${missing} món trong đơn chờ không còn bán nên đã bỏ ra.` : '');
    },
    drop: (order: HeldOrder) => run(() => service.drop(order.id)),
    /** Quản lý vừa nhập PIN duyệt cho giỏ `next`. */
    async approve(token: string, next: Cart) {
      let id = '';
      const failure = await run(async () => {
        id = await service.approve(token, toDraft(next, items));
      });
      if (!failure) setCart(approved(next, id, items));
      return failure;
    },
    resume(session: string) {
      service.resume(session);
      setLocked(false);
      setNotice('');
      void load();
    },
  };
}

export type CounterState = ReturnType<typeof useCounter>;
