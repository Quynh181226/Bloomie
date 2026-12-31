import { ApiError } from '../../lib/api.ts';
import type { CashShift, Colleague, HeldOrder, PosService, SaleItem } from './types.ts';

type Send = <T>(method: string, path: string, body?: object, session?: string) => Promise<T>;
type ServerItem = Omit<SaleItem, 'industry' | 'size' | 'color' | 'volume'> & {
  industry: 'FASHION' | 'COSMETIC' | 'ACCESSORY';
  size: string | null;
  color: string | null;
  volume: string | null;
};

/** Màn bán hàng với commerce-service. `send` gửi kèm token của máy quầy. */
export function createPosService(send: Send, session: string): PosService {
  const call = <T>(method: string, path: string, body?: object) => send<T>(method, path, body, session);
  const pos = 'commerce/v1/pos';
  return {
    shift: () =>
      call<CashShift>('GET', 'commerce/v1/cash-shifts/current').catch((e) => {
        if (e instanceof ApiError && e.code === 'SHIFT_NOT_OPEN') return null;
        throw e;
      }),
    async counter() {
      const { items, ...rest } = await call<{ discountPct: number; popular: string[]; items: ServerItem[] }>('GET', `${pos}/catalog`);
      return {
        ...rest,
        items: items.map(({ industry, size, color, volume, ...item }) => ({
          ...item,
          industry: industry.toLowerCase() as SaleItem['industry'],
          ...(size && { size }),
          ...(color && { color }),
          ...(volume && { volume }),
        })),
      };
    },
    advisors: async () => (await call<{ people: Colleague[] }>('GET', `${pos}/advisors`)).people,
    held: async () => (await call<{ orders: HeldOrder[] }>('GET', `${pos}/held-orders`)).orders,
    hold: async (draft, id) =>
      (await call<{ id: string }>(id ? 'PUT' : 'POST', id ? `${pos}/held-orders/${id}` : `${pos}/held-orders`, draft)).id,
    drop: (id) => call<void>('DELETE', `${pos}/held-orders/${id}`),
    approve: async (approvalToken, { lines, orderDiscount }) =>
      (await call<{ id: string }>('POST', `${pos}/discount-approvals`, { approvalToken, lines, orderDiscount })).id,
    async renew() {
      session = (await call<{ kioskSessionToken: string }>('POST', 'identity/v1/kiosk/pin-sessions/renew')).kioskSessionToken;
    },
    resume(next) {
      session = next;
    },
  };
}
